const mongoose = require('mongoose');

const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'Tools'];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      enum: {
        values: SKILL_CATEGORIES,
        message: `Category must be one of: ${SKILL_CATEGORIES.join(', ')}`,
      },
      index: true,
    },
    proficiency: {
      type: Number,
      required: [true, 'Skill proficiency is required'],
      min: [1, 'Proficiency must be at least 1'],
      max: [100, 'Proficiency cannot exceed 100'],
    },
    iconClass: {
      type: String,
      trim: true,
      default: 'icon-code',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Skill', skillSchema);
module.exports.SKILL_CATEGORIES = SKILL_CATEGORIES;
