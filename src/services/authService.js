import { mockUsers } from "../data/mockData";

export const authService = {
  /**
   * Log in a user by validating their role and email.
   * Resolves with the user profile on success.
   */
  login: (role, email, password) => {
    return new Promise((resolve, reject) => {
      // Simulate network latency (800ms)
      setTimeout(() => {
        if (!role || !email || !password) {
          reject(new Error("Please fill in all the required fields."));
          return;
        }

        const user = mockUsers[role.toLowerCase()];
        if (!user) {
          reject(new Error("Invalid role selected."));
          return;
        }

        // Email validation (case-insensitive)
        if (user.email.toLowerCase() !== email.trim().toLowerCase()) {
          reject(new Error("Invalid email for the selected role."));
          return;
        }

        // Mock password check (we accept password123 or just any non-empty password)
        if (password.length < 6) {
          reject(new Error("Password must be at least 6 characters."));
          return;
        }

        // Return user data on success
        resolve({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          designation: user.designation,
          department: user.department,
          initials: user.initials,
          rollNo: user.rollNo
        });
      }, 800);
    });
  },

  /**
   * Retrieves the mock profile details for the selected role.
   * Useful for showing details in the preview card before logging in.
   */
  getPreviewDetails: (role) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = mockUsers[role.toLowerCase()];
        resolve(user || null);
      }, 50);
    });
  }
};
