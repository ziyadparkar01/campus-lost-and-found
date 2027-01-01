package com.campusconnect.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface ImageStorageService {
    String store(MultipartFile image);
    Resource load(String filename);
}
