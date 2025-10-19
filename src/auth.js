import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import BusinessIcon from "@mui/icons-material/Business";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import GraphicEqIcon from "@mui/icons-material/GraphicEq";
import PollIcon from "@mui/icons-material/Poll";
import VoicemailIcon from "@mui/icons-material/Voicemail";
import { motion } from "framer-motion";

// Animation variants for icons
const iconVariants = {
  initial: { scale: 0.8, opacity: 0.7, rotate: -10 },
  animate: { scale: 1, opacity: 1, rotate: 0, transition: { type: "spring", stiffness: 300, damping: 20 } },
  whileHover: { scale: 1.15, rotate: 8, transition: { type: "spring", stiffness: 400 } },
};

export const tabs = [
  {
    label: "Admin Configuration",
    path: "/admin-config",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <AdminPanelSettingsIcon />
      </motion.span>
    ),
  },
  {
    label: "User Management",
    path: "/user-management",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <ManageAccountsIcon />
      </motion.span>
    ),
  },
  {
    label: "Security Profile Management",
    path: "/security-profile-management",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <ManageAccountsIcon />
      </motion.span>
    ),
  },
  {
    label: "Personalized Agent Greeting",
    path: "/personalized-greeting",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <RecordVoiceOverIcon />
      </motion.span>
    ),
  },
  {
    label: "Polly",
    path: "/polly",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <GraphicEqIcon />
      </motion.span>
    ),
  },
  {
    label: "Post Call Survey Configuration",
    path: "/post-call-survey",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <PollIcon />
      </motion.span>
    ),
  },
  {
    label: "Voicemails",
    path: "/voicemails",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <VoicemailIcon />
      </motion.span>
    ),
  },
  {
    label: "IT Service Desk Business Configuration",
    path: "/it-service-desk-business-config",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <BusinessIcon />
      </motion.span>
    ),
    children: [
      { label: "Configs", path: "/it-service-desk-business-config/configs" },
      { label: "Prompts", path: "/it-service-desk-business-config/prompts" },
      { label: "Agent Proficiency", path: "/it-service-desk-business-config/agent-proficiency" },
      { label: "Predefined Attributes", path: "/it-service-desk-business-config/predefined-attributes" },
    ],
  },
  {
    label: "Agent Proficiency Configuration",
    path: "/agent-proficiency-configuration",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <BusinessIcon />
      </motion.span>
    ),
    children: [
      { label: "Agent Proficiency Assignment", path: "/agent-proficiency-configuration/agent-proficiency-assignment" },
      { label: "Agent Proficiency Profiles", path: "/agent-proficiency-configuration/agent-proficiency-profiles" },
      { label: "Predefined Attributes", path: "/agent-proficiency-configuration/predefined-attributes" },
    ],
  },
  {
    label: "EMS Business Configuration",
    path: "/ems-business-config",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <BusinessIcon />
      </motion.span>
    ),
    children: [
      { label: "Configs", path: "/ems-business-config/configs" },
      { label: "Prompts", path: "/ems-business-config/prompts" },
      { label: "Agent Proficiency", path: "/ems-business-config/agent-proficiency" },
      { label: "Predefined Attributes", path: "/ems-business-config/predefined-attributes" },
    ],
  },
  {
    label: "OneSource Business Configuration",
    path: "/onesource-business-config",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <BusinessIcon />
      </motion.span>
    ),
    children: [
      { label: "Configs", path: "/onesource-business-config/configs" },
      { label: "Prompts", path: "/onesource-business-config/prompts" },
      { label: "Agent Proficiency", path: "/onesource-business-config/agent-proficiency" },
      { label: "Predefined Attributes", path: "/onesource-business-config/predefined-attributes" },
    ],
  },
  {
    label: "Task Templates",
    path: "/task-templates",
    icon: (
      <motion.span
        variants={iconVariants}
        initial="initial"
        animate="animate"
        whileHover="whileHover"
        style={{ display: "inline-flex" }}
      >
        <ManageAccountsIcon />
      </motion.span>
    ),
  },
];