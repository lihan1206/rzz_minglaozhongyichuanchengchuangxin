-- 创建数据库
CREATE DATABASE IF NOT EXISTS `tcm_inheritance` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `tcm_inheritance`;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `real_name` VARCHAR(50) NOT NULL,
  `role` VARCHAR(20) DEFAULT 'inheritor',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. 名老中医档案表
CREATE TABLE IF NOT EXISTS `doctors` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `title` VARCHAR(50) NOT NULL,
  `school` VARCHAR(100) DEFAULT NULL,
  `specialty` TEXT DEFAULT NULL,
  `disciples` TEXT DEFAULT NULL,
  `biography` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. 经验处方表
CREATE TABLE IF NOT EXISTS `prescriptions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `source` VARCHAR(100) DEFAULT NULL,
  `category` VARCHAR(50) DEFAULT NULL,
  `composition` TEXT NOT NULL,
  `indications` TEXT DEFAULT NULL,
  `compatibility_analysis` TEXT DEFAULT NULL,
  `usage_instructions` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. 结构化医案表
CREATE TABLE IF NOT EXISTS `medical_cases` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` INT NOT NULL,
  `case_number` VARCHAR(50) NOT NULL,
  `patient_gender` VARCHAR(10) DEFAULT NULL,
  `patient_age` INT DEFAULT NULL,
  `patient_occupation` VARCHAR(50) DEFAULT NULL,
  `chief_complaint` TEXT NOT NULL,
  `diagnostic_inspect` TEXT DEFAULT NULL,
  `diagnostic_listen` TEXT DEFAULT NULL,
  `diagnostic_inquire` TEXT DEFAULT NULL,
  `diagnostic_palpate` TEXT DEFAULT NULL,
  `syndrome_differentiation` TEXT DEFAULT NULL,
  `diagnosis_tcm` VARCHAR(100) DEFAULT NULL,
  `diagnosis_western` VARCHAR(100) DEFAULT NULL,
  `therapeutic_principle` TEXT DEFAULT NULL,
  `prescription_name` VARCHAR(100) DEFAULT NULL,
  `prescription_herbs` TEXT DEFAULT NULL,
  `usage_method` TEXT DEFAULT NULL,
  `follow_up_records` TEXT DEFAULT NULL,
  `appreciation` TEXT DEFAULT NULL,
  `created_by` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. 学术思想表
CREATE TABLE IF NOT EXISTS `thoughts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(50) DEFAULT NULL,
  `content` MEDIUMTEXT NOT NULL,
  `tags` VARCHAR(255) DEFAULT NULL,
  `created_by` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
