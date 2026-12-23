const express = require("express");
const router = express.Router();

const {
  createAnimal,
  getAllAnimals,
  getAnimalById,
  updateAnimal,
  deleteAnimal
} = require("../controllers/animalController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createAnimalSchema,
   updateAnimalSchema
} = require("../validators/animalValidator");

router.get("/", protect, getAllAnimals);

router.post(
  "/",
  protect,
  validate(createAnimalSchema),
  createAnimal
);

router.put(
  "/:id",
  protect,
  validate(updateAnimalSchema),
  updateAnimal
);

router.get("/:id", protect, getAnimalById);

router.delete("/:id", protect, deleteAnimal);

module.exports = router;