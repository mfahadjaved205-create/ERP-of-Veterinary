
const express = require("express");

const router = express.Router();

const {
  registerClinic,
  getAllClinics,
  getClinicById,
  updateClinic,
  deleteClinic
} = require("../controllers/clinicController");

router.post("/register", registerClinic);

router.get("/", getAllClinics);

router.get("/:id", getClinicById);

router.put("/:id", updateClinic);

router.delete("/:id", deleteClinic);

module.exports = router;
