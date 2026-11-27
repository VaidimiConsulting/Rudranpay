-- RudranPay Clean Production MySQL Schema (Matches Current Sequelize Models)
-- Import this file into your Hostinger phpMyAdmin database before starting the Node.js server.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `Users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') DEFAULT 'user',
  `walletBalance` FLOAT DEFAULT 0,
  `status` ENUM('active', 'blocked') DEFAULT 'active',
  `avatar` VARCHAR(255) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Services` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `category` VARCHAR(255) DEFAULT NULL,
  `price` FLOAT DEFAULT 0,
  `icon` VARCHAR(255) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Registrations` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `role` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `fatherHusbandName` VARCHAR(255) NOT NULL,
  `village` VARCHAR(255) DEFAULT NULL,
  `post` VARCHAR(255) DEFAULT NULL,
  `block` VARCHAR(255) DEFAULT NULL,
  `district` VARCHAR(255) DEFAULT NULL,
  `state` VARCHAR(255) DEFAULT NULL,
  `pinCode` VARCHAR(255) DEFAULT NULL,
  `contactNumber` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `education` VARCHAR(255) NOT NULL,
  `photo` VARCHAR(255) DEFAULT NULL,
  `feeAmount` FLOAT DEFAULT 0,
  `paymentMode` VARCHAR(255) DEFAULT 'PhonePe / UPI QR',
  `transactionId` VARCHAR(255) DEFAULT NULL,
  `paymentProof` VARCHAR(255) DEFAULT NULL,
  `paymentStatus` ENUM('Pending', 'Completed', 'Rejected') DEFAULT 'Pending',
  `adminNotes` TEXT DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `RequestHistories` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `refId` VARCHAR(255) NOT NULL,
  `amount` FLOAT DEFAULT 0,
  `status` VARCHAR(255) DEFAULT 'Pending',
  `mode` VARCHAR(255) DEFAULT 'Online',
  `userId` INT DEFAULT NULL,
  `serviceId` INT DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_requesthistories_refId` (`refId`),
  KEY `idx_requesthistories_userId` (`userId`),
  KEY `idx_requesthistories_serviceId` (`serviceId`),
  CONSTRAINT `fk_req_user` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_req_service` FOREIGN KEY (`serviceId`) REFERENCES `Services` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ContactMessages` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `type` ENUM('Contact', 'Grievance', 'General') DEFAULT 'Contact',
  `subject` VARCHAR(255) DEFAULT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('Pending', 'In Progress', 'Resolved') DEFAULT 'Pending',
  `adminReply` TEXT DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `PaymentSettings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `payeeName` VARCHAR(255) DEFAULT 'RUDRANARAYAN RUDRAN',
  `upiId` VARCHAR(255) DEFAULT 'rudranarayan@upi',
  `qrCodeImage` VARCHAR(255) DEFAULT 'uploads/payment-qr.png',
  `founderMemberFee` FLOAT DEFAULT 830,
  `fieldOfficerFee` FLOAT DEFAULT 570,
  `computerOperatorFee` FLOAT DEFAULT 450,
  `personalAssistantFee` FLOAT DEFAULT 1200,
  `bankName` VARCHAR(255) DEFAULT 'State Bank of India',
  `accountNumber` VARCHAR(255) DEFAULT '',
  `ifscCode` VARCHAR(255) DEFAULT '',
  `accountHolder` VARCHAR(255) DEFAULT 'RUDRANARAYAN RUDRAN',
  `isUpiActive` TINYINT(1) DEFAULT 1,
  `isBankActive` TINYINT(1) DEFAULT 1,
  `isCashActive` TINYINT(1) DEFAULT 1,
  `instructions` TEXT DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
