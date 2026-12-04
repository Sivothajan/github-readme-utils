import blacklistJson from '@/features/streak/server/access-control/blacklist.json';

type BlacklistType = {
  bots: string[];
  github_users: string[];
  github_organizations: string[];
  domains: string[];
};

const blacklist = blacklistJson as BlacklistType;

export const isBlacklisted = (
  item: string,
  type: keyof BlacklistType
): boolean => {
  return blacklist[type].includes(item);
};
