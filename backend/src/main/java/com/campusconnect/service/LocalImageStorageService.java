package com.campusconnect.service;

import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.MemoryCacheImageInputStream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LocalImageStorageService implements ImageStorageService {
    private static final Logger LOGGER = LoggerFactory.getLogger(LocalImageStorageService.class);
    private static final long MAX_IMAGE_BYTES = 5 * 1024 * 1024;
    private static final long MAX_PIXELS = 25_000_000;
    private static final Pattern STORED_NAME = Pattern.compile(
            "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|png)");
    private final Path directory;

    public LocalImageStorageService(@Value("${app.storage.upload-dir:./uploads}") String directory) {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    @Override
    public String store(MultipartFile image) {
        if (image.getSize() > MAX_IMAGE_BYTES) {
            throw new MaxUploadSizeExceededException(MAX_IMAGE_BYTES);
        }
        if (image.isEmpty()) {
            throw new BadRequestException("Image is empty");
        }

        String format = validateFilenameAndContentType(image);
        BufferedImage decoded = decode(image, format);
        if ("jpeg".equals(format)) {
            BufferedImage rgb = new BufferedImage(decoded.getWidth(), decoded.getHeight(), BufferedImage.TYPE_INT_RGB);
            Graphics2D graphics = rgb.createGraphics();
            try {
                graphics.drawImage(decoded, 0, 0, null);
            } finally {
                graphics.dispose();
            }
            decoded = rgb;
        }

        String filename = UUID.randomUUID() + ("png".equals(format) ? ".png" : ".jpg");
        Path target = directory.resolve(filename);
        try {
            Files.createDirectories(directory);
            try (OutputStream output = Files.newOutputStream(target, StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE)) {
                if (!ImageIO.write(decoded, format, output)) {
                    throw new IOException("No image writer available for " + format);
                }
            } catch (FileAlreadyExistsException exception) {
                throw exception;
            } catch (IOException exception) {
                deleteFile(target);
                throw exception;
            }
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not save image", exception);
        }
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCompletion(int status) {
                    if (status == STATUS_ROLLED_BACK) {
                        deleteFile(target);
                    }
                }
            });
        }
        return filename;
    }

    @Override
    public Resource load(String filename) {
        if (!STORED_NAME.matcher(filename).matches()) {
            throw new ResourceNotFoundException("Image not found");
        }
        Path path = directory.resolve(filename).normalize();
        if (!directory.equals(path.getParent()) || !Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)
                || !Files.isReadable(path)) {
            throw new ResourceNotFoundException("Image not found");
        }
        return new FileSystemResource(path);
    }

    private String validateFilenameAndContentType(MultipartFile image) {
        String filename = image.getOriginalFilename();
        String lower = filename == null ? "" : filename.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".png") && "image/png".equalsIgnoreCase(image.getContentType())) {
            return "png";
        }
        if ((lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
                && "image/jpeg".equalsIgnoreCase(image.getContentType())) {
            return "jpeg";
        }
        throw new BadRequestException("Upload a JPEG or PNG image with a matching extension and content type");
    }

    private BufferedImage decode(MultipartFile image, String format) {
        byte[] bytes;
        try (InputStream input = image.getInputStream()) {
            bytes = input.readNBytes((int) MAX_IMAGE_BYTES + 1);
        } catch (IOException exception) {
            throw new BadRequestException("Image is not readable");
        }
        if (bytes.length > MAX_IMAGE_BYTES) {
            throw new MaxUploadSizeExceededException(MAX_IMAGE_BYTES);
        }
        try (ImageInputStream stream = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(stream);
            if (!readers.hasNext()) {
                throw new BadRequestException("Image is not a readable JPEG or PNG");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(stream, true, true);
                if (!format.equalsIgnoreCase(reader.getFormatName())) {
                    throw new BadRequestException("Image bytes do not match the declared file type");
                }
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new BadRequestException("Image exceeds 25 megapixels");
                }
            } finally {
                reader.dispose();
            }
            BufferedImage decoded = ImageIO.read(new ByteArrayInputStream(bytes));
            if (decoded == null) {
                throw new BadRequestException("Image is not a readable JPEG or PNG");
            }
            return decoded;
        } catch (IOException exception) {
            throw new BadRequestException("Image is not a readable JPEG or PNG");
        }
    }

    private void deleteFile(Path path) {
        try {
            Files.deleteIfExists(path);
        } catch (IOException exception) {
            LOGGER.warn("Could not remove image {}", path.getFileName(), exception);
        }
    }
}
