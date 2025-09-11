"use client";

import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useEffect } from "react";
import { useTheme } from "next-themes";

export const useOnboardingTour = (startTour, onTourComplete) => {
  const { theme } = useTheme();

  useEffect(() => {
    if (startTour) {
      const driverObj = driver({
        showProgress: true,
        popoverClass: `driverjs-theme ${theme}`,
        steps: [
          {
            element: "#welcome-card",
            popover: {
              title: "Welcome to Your Dashboard",
              description:
                "This is your main dashboard where you can see an overview of your account.",
            },
          },
          {
            element: "#team-members-card",
            popover: {
              title: "Team Members",
              description: "Manage your team members and view their roles here.",
            },
          },
          {
            element: "#recent-activity-card",
            popover: {
              title: "Recent Activity",
              description:
                "Keep track of recent activities within your organization.",
            },
          },
        ],
        onDestroyed: () => {
          if (onTourComplete) {
            onTourComplete();
          }
        },
      });

      driverObj.drive();
    }
  }, [startTour, theme, onTourComplete]);
};
