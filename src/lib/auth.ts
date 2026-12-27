// JWT decode hone ke baad:
// const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string; role: string; sid?: string };

if (!decoded?.userId || !decoded?.sid) {
  return null;
}

const user = await prisma.user.findUnique({
  where: { id: decoded.userId },
});

if (
  !user ||
  !user.isActive ||
  user.isLocked ||
  !user.activeSessionId ||
  user.activeSessionId !== decoded.sid
) {
  return null;
}

return user;