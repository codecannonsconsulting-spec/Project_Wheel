export const formatStatus = (status: string): string => {
  switch (status) {
    case "deadline_missed":
      return "Overdue";
    case "deadline_soon":
      return "Due Soon";
    case "missing_deadline":
      return "No Deadline";
    default:
      return "";
  }
};
