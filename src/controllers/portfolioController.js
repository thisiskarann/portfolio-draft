const Profile = require('../models/Profile');
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const { SKILL_CATEGORIES } = require('../models/Skill');

/**
 * Groups an array of skill documents by category in deterministic category order.
 * @param {Array<Object>} skills
 * @returns {Record<string, Array<Object>>}
 */
const groupSkillsByCategory = (skills) => {
  const grouped = {};

  for (const category of SKILL_CATEGORIES) {
    grouped[category] = [];
  }

  for (const skill of skills) {
    if (!grouped[skill.category]) {
      grouped[skill.category] = [];
    }
    grouped[skill.category].push(skill);
  }

  return grouped;
};

/**
 * GET /api/portfolio
 * Aggregates profile, projects (sorted by order), and skills (grouped by category).
 */
const getPortfolio = async (req, res, next) => {
  try {
    const [profile, projects, rawSkills] = await Promise.all([
      Profile.findOne().select('-__v').lean(),
      Project.find().sort({ order: 1, createdAt: -1 }).select('-__v').lean(),
      Skill.find().sort({ category: 1, proficiency: -1, name: 1 }).select('-__v').lean(),
    ]);

    const skills = groupSkillsByCategory(rawSkills);

    res.status(200).json({
      success: true,
      data: {
        profile: profile || null,
        projects,
        skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/projects?category=all
 * Returns projects sorted by order, optionally filtered by category.
 */
const getProjects = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = {};

    if (category && typeof category === 'string' && category.trim().toLowerCase() !== 'all') {
      const escaped = category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.category = new RegExp(`^${escaped}$`, 'i');
    }

    const projects = await Project.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .select('-__v')
      .lean();

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPortfolio,
  getProjects,
};
