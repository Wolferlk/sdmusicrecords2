export type Platform = {
  id: string;
  name: string;
  category: string;
  intro: string;
  ways: [title: string, detail: string][];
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
      ['In-stream ads', 'Earn from ads in your videos once you meet the eligibility criteria.'],
      ['Stars', 'Fans send Stars as virtual gifts on live videos and reels.'],
      ['Branded content & ads on reels', 'Earn from sponsored posts and reels ads.'],
      ['Bonus programs (invite-only)', 'Meta offers bonuses for viral posts, reels or new features.'],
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
      ['Partner Program', 'Meet the YPP requirements to earn from ads.'],
      ['Shorts', 'Earn through Shorts ad revenue sharing.'],
      ['Super Chat, Stickers & Thanks', 'Viewers can pay you during live streams.'],
      ['Channel memberships', 'Offer exclusive content for a monthly fee.'],
      ['Brand deals & affiliates', 'Partner with brands for sponsorships.'],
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
      ['Reels bonuses (invite-only)', 'Get paid based on Reels views and performance.'],
      ['Ads revenue sharing', 'Earn from long-form videos and reels.'],
      ['Subscriptions', 'Offer exclusive content to paying subscribers.'],
      ['Sponsorships & affiliates', 'Get paid for sponsored posts.'],
      ['Badges', 'Viewers can send Badges during live streams.'],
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
      ['Royalties', 'Around $0.003 – $0.005 per stream.'],
      ['Fan support', 'Listeners can send direct tips.'],
      ['Artist subscriptions', 'Paid artist subscriptions are in testing.'],
      ['Sponsorships & brand deals', 'Partner with brands for promotions.'],
      ['Live shows & merch', 'Promote shows and sell merchandise via Spotify.'],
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
