package com.ah.web.config;

import org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Repairs the Flyway schema history before migrating so a previously
 * failed migration (e.g. a seed script corrected after a failed deploy)
 * does not block startup forever. Repair only removes failed entries and
 * realigns checksums; it does not change application data.
 */
@Configuration
public class FlywayConfig {

    @Bean
    public FlywayMigrationStrategy repairThenMigrateStrategy() {
        return flyway -> {
            flyway.repair();
            flyway.migrate();
        };
    }
}
