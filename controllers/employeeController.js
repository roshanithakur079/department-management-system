
const Employee = require("../models/Employee");
const Department = require("../models/Department");
const mongoose = require("mongoose");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9]{10}$/;


// CREATE EMPLOYEE
const createEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      designation,
      department,
    } = req.body || {};

    // Check required fields and data types
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof designation !== "string" ||
      typeof department !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !designation.trim() ||
      !department.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all employee details",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanDesignation = designation.trim();

    // Name validation
    if (cleanName.length > 100) {
      return res.status(400).json({
        message: "Employee name cannot exceed 100 characters",
      });
    }

    // Email validation
    if (
      cleanEmail.length > 254 ||
      !emailPattern.test(cleanEmail)
    ) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // Phone validation
    if (!phonePattern.test(cleanPhone)) {
      return res.status(400).json({
        message: "Phone number must contain exactly 10 digits",
      });
    }

    // Designation validation
    if (cleanDesignation.length > 100) {
      return res.status(400).json({
        message: "Designation cannot exceed 100 characters",
      });
    }

    // Department ID validation
    if (!mongoose.Types.ObjectId.isValid(department)) {
      return res.status(400).json({
        message: "Invalid department ID",
      });
    }

    // Check department exists
    const departmentExists = await Department.findById(department);

    if (!departmentExists) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    // Check duplicate email
    const existingEmployee = await Employee.findOne({
      email: cleanEmail,
    });

    if (existingEmployee) {
      return res.status(409).json({
        message: "Employee email already exists",
      });
    }

    // Create employee
    const employee = await Employee.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      designation: cleanDesignation,
      department,
      createdBy: req.user._id,
    });

    // Populate department and creator details
    await employee.populate("department", "name");
    await employee.populate("createdBy", "name email");

    res.status(201).json({
      message: "Employee created successfully",
      employee,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Employee email already exists",
      });
    }

    res.status(500).json({
      message: "Failed to create employee",
      error: error.message,
    });
  }
};


// GET ALL EMPLOYEES
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate("department", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: employees.length,
      employees,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to get employees",
      error: error.message,
    });
  }
};


// UPDATE EMPLOYEE
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    // Validate employee ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid employee ID",
      });
    }

    // Find employee
    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const updates = {};

    // Update name
    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim()
      ) {
        return res.status(400).json({
          message: "Employee name cannot be empty",
        });
      }

      updates.name = body.name.trim();

      if (updates.name.length > 100) {
        return res.status(400).json({
          message: "Employee name cannot exceed 100 characters",
        });
      }
    }

    // Update email
    if (body.email !== undefined) {
      if (typeof body.email !== "string") {
        return res.status(400).json({
          message: "Invalid email address",
        });
      }

      const cleanEmail = body.email.trim().toLowerCase();

      if (
        cleanEmail.length > 254 ||
        !emailPattern.test(cleanEmail)
      ) {
        return res.status(400).json({
          message: "Please enter a valid email address",
        });
      }

      const existingEmployee = await Employee.findOne({
        email: cleanEmail,
        _id: { $ne: id },
      });

      if (existingEmployee) {
        return res.status(409).json({
          message: "Email already belongs to another employee",
        });
      }

      updates.email = cleanEmail;
    }

    // Update phone
    if (body.phone !== undefined) {
      if (
        typeof body.phone !== "string" ||
        !phonePattern.test(body.phone.trim())
      ) {
        return res.status(400).json({
          message: "Phone number must contain exactly 10 digits",
        });
      }

      updates.phone = body.phone.trim();
    }

    // Update designation
    if (body.designation !== undefined) {
      if (
        typeof body.designation !== "string" ||
        !body.designation.trim()
      ) {
        return res.status(400).json({
          message: "Designation cannot be empty",
        });
      }

      updates.designation = body.designation.trim();

      if (updates.designation.length > 100) {
        return res.status(400).json({
          message: "Designation cannot exceed 100 characters",
        });
      }
    }

    // Update department
    if (body.department !== undefined) {
      if (
        typeof body.department !== "string" ||
        !mongoose.Types.ObjectId.isValid(body.department)
      ) {
        return res.status(400).json({
          message: "Invalid department ID",
        });
      }

      const departmentExists = await Department.findById(
        body.department
      );

      if (!departmentExists) {
        return res.status(404).json({
          message: "Department not found",
        });
      }

      updates.department = body.department;
    }

    // Check update fields
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Please provide valid details to update",
      });
    }

    // Save updates
    Object.assign(employee, updates);

    await employee.save();

    await employee.populate("department", "name");
    await employee.populate("createdBy", "name email");

    res.status(200).json({
      message: "Employee updated successfully",
      employee,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Employee email already exists",
      });
    }

    res.status(500).json({
      message: "Failed to update employee",
      error: error.message,
    });
  }
};


// DELETE EMPLOYEE
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate employee ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid employee ID",
      });
    }

    // Find employee
    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    // Delete employee
    await employee.deleteOne();

    res.status(200).json({
      message: "Employee deleted successfully",
      employee: {
        id: employee._id,
        name: employee.name,
      },
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete employee",
      error: error.message,
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  createEmployee,
  getEmployees,
  updateEmployee,
  deleteEmployee,
};
