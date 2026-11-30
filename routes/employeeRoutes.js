
const express = require("express");
const router = express.Router();

const {
  createEmployee,
  getEmployees,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All logged-in users can view employees
router.get("/", protect, getEmployees);

// Only Admin can add employees
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createEmployee
);

// Only Admin can update employees
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateEmployee
);

// Only Admin can delete employees
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteEmployee
);

module.exports = router;
