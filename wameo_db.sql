-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.0.30 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.1.0.6537
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for wameo_db
CREATE DATABASE IF NOT EXISTS `wameo_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `wameo_db`;

-- Dumping structure for table wameo_db.client_devices
CREATE TABLE IF NOT EXISTS `client_devices` (
  `id_device` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `core_id` int DEFAULT NULL,
  `client_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `device_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `phone_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `connected_date` datetime DEFAULT NULL,
  `disconnect_date` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id_device`) USING BTREE,
  KEY `FK_client_devices_users` (`user_id`) USING BTREE,
  KEY `FK_client_devices_grpc_queue_routes` (`core_id`) USING BTREE,
  CONSTRAINT `FK_client_devices_grpc_queue_routes` FOREIGN KEY (`core_id`) REFERENCES `grpc_queue_routes` (`core_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_client_devices_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table wameo_db.client_devices: ~11 rows (approximately)
DELETE FROM `client_devices`;
INSERT INTO `client_devices` (`id_device`, `user_id`, `core_id`, `client_id`, `device_name`, `phone_number`, `connected_date`, `disconnect_date`, `created_at`, `updated_at`) VALUES
	(1, 3, 101, 'xx1', 'Whatsapp 1', '6283357772', NULL, NULL, NULL, NULL),
	(2, 1, 101, 'xx2', 'Whatsapp 2', '6283357773', NULL, NULL, NULL, NULL),
	(3, 1, 102, 'xx3', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(4, 3, 101, 'xx4', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(5, 1, 102, 'xx5', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(6, 1, 101, 'xx6', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(7, 1, 102, 'xx7', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(8, 1, 101, 'xx8', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(9, 1, 102, 'xx9', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(10, 1, 102, 'xx10', 'Whatsapp 3', '6283357773', NULL, NULL, NULL, NULL),
	(14, 3, 101, 'yy1', 'wa faisol', '629334223332', NULL, NULL, '2024-07-26 22:43:42', '2024-07-26 22:43:42');

-- Dumping structure for table wameo_db.grpc_queue_routes
CREATE TABLE IF NOT EXISTS `grpc_queue_routes` (
  `app_id` int NOT NULL AUTO_INCREMENT,
  `core_id` int DEFAULT NULL,
  `grpc_addr` varchar(50) DEFAULT NULL,
  `msg_queue` varchar(50) DEFAULT NULL,
  `active_status` enum('active','inactive') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`app_id`) USING BTREE,
  KEY `core_id` (`core_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table wameo_db.grpc_queue_routes: ~2 rows (approximately)
DELETE FROM `grpc_queue_routes`;
INSERT INTO `grpc_queue_routes` (`app_id`, `core_id`, `grpc_addr`, `msg_queue`, `active_status`) VALUES
	(1, 101, '127.0.0.1:50051', 'queue.test', 'active'),
	(2, 102, '127.0.0.1:50052', 'queue.test2', 'active');

-- Dumping structure for table wameo_db.users
CREATE TABLE IF NOT EXISTS `users` (
  `id_user` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `username` varchar(100) DEFAULT NULL,
  `password` varchar(100) DEFAULT NULL,
  `register_date` date DEFAULT NULL,
  `is_active` enum('Y','N') DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id_user`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table wameo_db.users: ~25 rows (approximately)
DELETE FROM `users`;
INSERT INTO `users` (`id_user`, `name`, `email`, `username`, `password`, `register_date`, `is_active`, `created_at`, `updated_at`) VALUES
	(1, 'Faisol', 'faisolkaztelo69gmail.com', 'faisol', 'faisol123', NULL, NULL, NULL, NULL),
	(2, 'Faisol', 'sol@gmail.com', '\'sol', '$2a$08$T6ePryPcpr/GWK1CCB6su.ZDkTxLl8Xhw9PNR0t0fXutNFgw3QiVa', NULL, NULL, NULL, NULL),
	(3, 'Faisol', 'sol@gmail.com', 'sol', '$2a$08$thOU1Ilk/hBT8B6pnMKXnOZQKV6w9KgUE1cvWb.h.H26cOsitfsEG', NULL, NULL, NULL, NULL),
	(4, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$D40ieBoq1WG0yn8rt2m2t.aTbyBbIHk3kqYmkmmYWYrCcyDhjugs.', NULL, NULL, NULL, NULL),
	(5, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$erGEFKU9OqLPojqizwC5Mu/K8RwFcF5qxXN8eLsG2LVSC3fa845/q', NULL, NULL, NULL, NULL),
	(6, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$VhDUkBbHM8YpptdOEMqQquD/wxYJrjvCBMSvGCCET/qRIq/6.bgmS', NULL, NULL, NULL, NULL),
	(7, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$kmVons87xuCYTfFfwTUF5eg/2JUtE5Os9Yoj71VZqcOyDFM8HQbJm', NULL, NULL, NULL, NULL),
	(8, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$yi5NXB8oODjfyFs56mjEEOl9sM2QQXGQOoZVKUayJItomXz3w0K8y', NULL, NULL, NULL, NULL),
	(9, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$pVGMdnsMCn1C5bbbT2TOJOW5lr1pshSKWZm92odnjhIE4zLbA4xy.', NULL, NULL, NULL, NULL),
	(10, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$53afLD3QOznMz/K61L0kvO6kiLwNGLYXXnAsYbMpeoSfNsHGS245W', NULL, NULL, NULL, NULL),
	(11, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$dZ20rnn3Z031ykao8E6mkOgVOYhFksoWuiD412/UxYwaVkLRnKK7i', NULL, NULL, NULL, NULL),
	(12, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$UgFj3D31n3VIWZEQSpJLt.KXbOf1FNePxN5jdGL4HYCqsCW2vMGAG', NULL, NULL, NULL, NULL),
	(13, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$l.lZu0co7KOTYDh4uZ.LsOgcmE3gP6pvQz0Nb7sSbCMiiIxmu3EXu', NULL, NULL, NULL, NULL),
	(14, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$L22sUtfpqPBjlYs9lOCRtOeLJq0N4RbAvoDZhNe/VPIPfQCtjgTSe', NULL, NULL, NULL, NULL),
	(15, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$fADJF3NY5jjAOPf463j58elh6b/oJVRabxgnHH3P/FPBrV98vEIuq', NULL, NULL, NULL, NULL),
	(16, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$Z8O2t5xj5wu3sCy3tvtTcujuhFys2TP0IBMFcWqWSzmdKq1ohmN3C', NULL, NULL, NULL, NULL),
	(17, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$Hjm1BxRrffMeTkjM5FOxzeIsaIpY7DNdcaRk8Ov7mvG14KYq9FbCi', NULL, NULL, NULL, NULL),
	(18, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$J2gHSZoMCFWs5Mf1AlhoG.XBUuF.lIz7fx9inuBMH50aUaQEPXneS', NULL, NULL, NULL, NULL),
	(19, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$EJlwKMtEpG9AheA.8xdh5.KVN9hLxVYmJRvd433ZXU8h5lPrWWjpy', NULL, NULL, NULL, NULL),
	(20, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$4cN8ZrLrWf19MzfZm/ZhVuYmL0R.V.E5pSfDUm52GEY5/GbVIGMT6', NULL, NULL, NULL, NULL),
	(21, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$B91wdaPInfEizVALxWjTi.zXeR1wScdpBTfKwvuCKu6e876a3Clya', NULL, NULL, NULL, NULL),
	(22, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$0/MHJq3gE7mQ8Oc.jBZGYev3cGMjPf38JBZ8lUMFnpBnmeTda7iq6', NULL, NULL, NULL, NULL),
	(23, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$Ci5lQJ3tXB8e8/V8ugE2w.BFgAi0mDmkbhX3hOEQNx8.Qs6f.W6M.', NULL, NULL, NULL, NULL),
	(24, 'SolSol', 'sol111@gmail.com', 'sol123', '$2a$08$TzzmvsiJzP82jGqcITjjCezP9FgblQ2A8Zt9IfxYkTjcB2OiwCLDO', NULL, NULL, NULL, NULL),
	(25, 'SolSol', 'sol1112@gmail.com', 'sol1234', '$2a$08$Xudevv4re51AqUwANcWbd.XHM8VUmVr7YakiYyPhAhOz/SNZ1KDYy', NULL, NULL, NULL, NULL);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
