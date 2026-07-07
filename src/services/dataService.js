import { mockNotices, mockKPIs, mockSchedules } from "../data/mockData";

export const dataService = {
  /**
   * Get notices / circulars filtered by user role.
   */
  getNotices: (role) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!role) {
          resolve([]);
          return;
        }
        const filtered = mockNotices.filter((notice) =>
          notice.roles.includes(role.toLowerCase())
        );
        resolve(filtered);
      }, 400);
    });
  },

  /**
   * Get KPI metrics list for the given role.
   */
  getKPIs: (role) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!role || !mockKPIs[role.toLowerCase()]) {
          reject(new Error("No KPIs found for this role"));
          return;
        }
        resolve(mockKPIs[role.toLowerCase()]);
      }, 300);
    });
  },

  /**
   * Get scheduled class/event details for the given role and day.
   * day: 0 (Sunday) to 6 (Saturday).
   */
  getSchedule: (role, day) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!role || !mockSchedules[role.toLowerCase()]) {
          resolve(null);
          return;
        }
        const schedule = mockSchedules[role.toLowerCase()][day];
        resolve(schedule || null);
      }, 400);
    });
  }
};
