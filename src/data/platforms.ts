export type Platform = {
  id: string;
  name: string;
  category: string;
  intro: string;
  ways: { title: string; detail: string }[];
  requirements: string[];
  earning: string;
  earningNote: string;
};

export const platforms: Platform[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'Social media',
    intro:
      'Normal text and image posts don’t generate revenue. Only videos, reels and branded content have earning potential.',
    ways: [
      { title: 'In-stream ads', detail: 'Earn from ads in your videos once you meet the eligibility criteria.' },
      { title: 'Stars', detail: 'Fans send Stars as virtual gifts on live videos and reels.' },
      { title: 'Branded content & ads on reels', detail: 'Earn from sponsored posts and reels ads.' },
      { title: 'Bonus programs (invite-only)', detail: 'Meta offers bonuses for viral posts, reels or new features.' },
    ],
    requirements: [
      '10,000 followers',
      '600,000 minutes of watch time in the last 60 days',
      'At least 5 active videos',
      'Comply with Facebook Partner Monetization Policies',
    ],
    earning: '$1 – $3 per 1,000 views',
    earningNote: 'Varies based on ad revenue.',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Video streaming',
    intro: 'YouTube pays when your videos get views and your channel meets its eligibility criteria.',
    ways: [
      { title: 'Partner Program', detail: 'Meet the YPP requirements to earn from ads.' },
      { title: 'Shorts', detail: 'Earn through Shorts ad revenue sharing.' },
      { title: 'Super Chat, Stickers & Thanks', detail: 'Viewers can pay you during live streams.' },
      { title: 'Channel memberships', detail: 'Offer exclusive content for a monthly fee.' },
      { title: 'Brand deals & affiliates', detail: 'Partner with brands for sponsorships.' },
    ],
    requirements: [
      '500 subscribers',
      '3,000 public watch hours in the past 12 months, or 3 million Shorts views in the last 90 days',
      '2-Step Verification enabled',
      'No active community guideline strikes',
    ],
    earning: '$1 – $3 per 1,000 views',
    earningNote: 'Sponsorships and memberships can increase earnings.',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Social media',
    intro: 'Instagram offers several ways to earn, depending on the type of content you post.',
    ways: [
      { title: 'Reels bonuses (invite-only)', detail: 'Get paid based on Reels views and performance.' },
      { title: 'Ads revenue sharing', detail: 'Earn from long-form videos and reels.' },
      { title: 'Subscriptions', detail: 'Offer exclusive content to paying subscribers.' },
      { title: 'Sponsorships & affiliates', detail: 'Get paid for sponsored posts.' },
      { title: 'Badges', detail: 'Viewers can send Badges during live streams.' },
    ],
    requirements: ['10,000+ followers', 'High engagement & watch time', 'Must be 18+', 'Live in an eligible country'],
    earning: '$50 – $500 per post',
    earningNote: 'For small influencers; up to $10,000+ for larger accounts.',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'Music streaming',
    intro: 'Spotify pays artists for their music, and payouts depend on streams.',
    ways: [
      { title: 'Royalties', detail: 'Around $0.003 – $0.005 per stream.' },
      { title: 'Fan support', detail: 'Listeners can send direct tips.' },
      { title: 'Artist subscriptions', detail: 'Paid artist subscriptions are in testing.' },
      { title: 'Sponsorships & brand deals', detail: 'Partner with brands for promotions.' },
      { title: 'Live shows & merch', detail: 'Promote shows and sell merchandise via Spotify.' },
    ],
    requirements: [
      'Upload music through a Spotify-approved distributor',
      'Promote songs to get more streams',
      'Engage with fans & get on popular playlists',
    ],
    earning: '$3,000 – $5,000 per 1 million streams',
    earningNote: 'More from sponsorships and merch.',
  },
];
