export const isAdminRole = (role) => role != null && String(role).trim() === "2";

const asList = (value) => (Array.isArray(value) ? value : []);

export const toProfileUser = (payload) => {
  const profileList = Array.isArray(payload?.profile)
    ? payload.profile
    : Array.isArray(payload)
      ? payload
      : null;
  const record = profileList ? profileList[0] : payload;
  if (!record || typeof record !== "object" || Array.isArray(record)) return null;

  const fullName =
    record.sname?.trim() ||
    [record.firstName, record.lastName].filter((part) => part?.trim()).join(" ") ||
    record.fullName ||
    record.email ||
    "";

  const role = record.role ?? record.roleType;

  return {
    ...record,
    fullName,
    role: role == null || role === "" ? role : String(role),
    lstStockView: asList(payload?.lstStockView),
    lstStockLikes: asList(payload?.lstStockLikes),
  };
};

export const getUserDisplayName = (user) => {
  const record = Array.isArray(user) ? user[0] : user;
  if (!record || typeof record !== "object") return "";

  return (
    [record.firstName, record.lastName].filter((part) => part?.trim()).join(" ") ||
    record.sname?.trim() ||
    ""
  );
};
