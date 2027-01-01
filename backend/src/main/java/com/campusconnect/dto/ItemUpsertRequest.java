package com.campusconnect.dto;

import com.campusconnect.model.enums.ReportType;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.deser.std.StdScalarDeserializer;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.io.IOException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;

public record ItemUpsertRequest(
        @NotNull ReportType reportType,
        @NotBlank(message = "Item name is required") @Size(max = 150) String itemName,
        @NotNull @Positive Long categoryId,
        @NotBlank @Size(max = 50) String colour,
        @NotBlank @Size(max = 16000) String description,
        @NotNull @Positive Long locationId,
        @NotNull @JsonDeserialize(using = IncidentAtDeserializer.class) Instant incidentAt,
        @Size(max = 16000) String privateIdentifyingDetails) {

    public static final class IncidentAtDeserializer extends StdScalarDeserializer<Instant> {
        public IncidentAtDeserializer() {
            super(Instant.class);
        }

        @Override
        public Instant deserialize(JsonParser parser, DeserializationContext context) throws IOException {
            String value = parser.getValueAsString();
            if (value == null) {
                return (Instant) context.handleUnexpectedToken(Instant.class, parser);
            }
            try {
                return Instant.parse(value);
            } catch (DateTimeParseException ignored) {
                try {
                    return LocalDateTime.parse(value).toInstant(ZoneOffset.UTC);
                } catch (DateTimeParseException invalid) {
                    return (Instant) context.handleWeirdStringValue(Instant.class, value,
                            "Expected an ISO-8601 instant or local date and time");
                }
            }
        }
    }
}
