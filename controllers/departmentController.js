
const Department = require("../models/Department");
const User = require("../models/User");
const Employee = require("../models/Employee");
const mongoose = require("mongoose");

// CREATE DEPARTMENT
const createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body || {};

    // Required field validation
    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !name.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Department name and description are required",
      });
    }

    const cleanName = name.trim();
    const cleanDescription = description.trim();

    // Length validation
    if (cleanName.length > 100) {
      return res.status(400).json({
        message: "Department name cannot exceed 100 characters",
      });
    }

    if (cleanDescription.length > 500) {
      return res.status(400).json({
        message: "Description cannot exceed 500 characters",
      });
    }

    // Duplicate department check (case-insensitive)
    const existingDepartment = await Department.findOne({
      name: cleanName,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (existingDepartment) {
      return res.status(409).json({
        message: "Department already exists",
      });
    }

    // Create department
    const department = await Department.create({
      name: cleanName,
      description: cleanDescription,
      createdBy: req.user._id,
    });

    res.status(201).json({
      message: "Department created successfully",
      department,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Department already exists",
      });
    }

    res.status(500).json({
      message: "Failed to create department",
      error: error.message,
    });
  }
};


// GET ALL DEPARTMENTS
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("head", "name email role")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: departments.length,
      departments,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to get departments",
      error: error.message,
    });
  }
};


// UPDATE DEPARTMENT
const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    // Validate department ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid department ID",
      });
    }

    // Find department
    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    const updates = {};

    // Validate name if provided
    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim()
      ) {
        return res.status(400).json({
          message: "Department name cannot be empty",
        });
      }

      const cleanName = body.name.trim();

      if (cleanName.length > 100) {
        return res.status(400).json({
          message: "Department name cannot exceed 100 characters",
        });
      }

      // Check duplicate name
      const existingDepartment = await Department.findOne({
        name: cleanName,
        _id: { $ne: id },
      }).collation({
        locale: "en",
        strength: 2,
      });

      if (existingDepartment) {
        return res.status(409).json({
          message: "Department name already exists",
        });
      }

      updates.name = cleanName;
    }

    // Validate description if provided
    if (body.description !== undefined) {
      if (
        typeof body.description !== "string" ||
        !body.description.trim()
      ) {
        return res.status(400).json({
          message: "Description cannot be empty",
        });
      }

      const cleanDescription = body.description.trim();

      if (cleanDescription.length > 500) {
        return res.status(400).json({
          message: "Description cannot exceed 500 characters",
        });
      }

      updates.description = cleanDescription;
    }

    // Check if anything was provided
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Please provide department details to update",
      });
    }

    // Update department
    Object.assign(department, updates);

    const updatedDepartment = await department.save();

    res.status(200).json({
      message: "Department updated successfully",
      department: updatedDepartment,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Department name already exists",
      });
    }

    res.status(500).json({
      message: "Failed to update department",
      error: error.message,
    });
  }
};


// DELETE DEPARTMENT
const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate department ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid department ID",
      });
    }

    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    // Check assigned employees
    const assignedEmployee = await Employee.exists({
      department: id,
    });

    if (assignedEmployee) {
      return res.status(409).json({
        message: "Cannot delete department because employees are assigned to it",
      });
    }

    // Delete department
    await department.deleteOne();

    res.status(200).json({
      message: "Department deleted successfully",
      department: {
        id: department._id,
        name: department.name,
      },
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete department",
      error: error.message,
    });
  }
};


// ASSIGN DEPARTMENT HEAD
const assignDepartmentHead = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body || {};

    // Check user ID
    if (!userId || typeof userId !== "string") {
      return res.status(400).json({
        message: "Please provide a valid user ID",
      });
    }

    // Validate both IDs
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "Invalid department ID or user ID",
      });
    }

    // Find department
    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Only faculty can become department head
    if (user.role !== "faculty") {
      return res.status(400).json({
        message: "Only faculty members can be department head",
      });
    }

    // Assign department head
    department.head = user._id;

    await department.save();

    await department.populate(
      "head",
      "name email role"
    );

    res.status(200).json({
      message: "Department head assigned successfully",
      department,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to assign department head",
      error: error.message,
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  createDepartment,
  getDepartments,
  updateDepartment,
  deleteDepartment,
  assignDepartmentHead,
};
