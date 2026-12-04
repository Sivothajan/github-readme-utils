type GitHubContributionDay = {
  date: string;
  contributionCount: number;
};

type GitHubContributionWeek = {
  contributionDays: GitHubContributionDay[];
};

type GitHubContributionCalendar = {
  weeks: GitHubContributionWeek[];
};

type GitHubContributionCollection = {
  contributionYears: number[];
  contributionCalendar: GitHubContributionCalendar;
};

export type GitHubUser = {
  createdAt: string;
  contributionsCollection: GitHubContributionCollection;
};
