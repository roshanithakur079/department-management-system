
const express = require("express");
const router = express.Router();

const {
  createDepartment,
  getDepartments,
  updateDepartment,
  deleteDepartment,
  assignDepartmentHead,
} = require("../controllers/departmentController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All logged-in users can view departments
router.get("/", protect, getDepartments);

// Only Admin can create department
router.post("/", protect, authorizeRoles("admin"), createDepartment);

// Only Admin can assign department head
router.put(
  "/:id/head",
  protect,
  authorizeRoles("admin"),
  assignDepartmentHead
);

// Only Admin can update department
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateDepartment
);

// Only Admin can delete department
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteDepartment
);

module.exports = router;
