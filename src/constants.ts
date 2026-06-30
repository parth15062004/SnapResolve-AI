// src/constants.ts

export interface WardOption {
  value: string;
  label: string;
}

export interface DistrictOption {
  value: string;
  label: string;
  wards: WardOption[];
}

export interface StateOption {
  value: string;
  label: string;
  districts: DistrictOption[];
}

export const LOCATION_HIERARCHY: StateOption[] = [
  {
    value: 'Maharashtra',
    label: 'Maharashtra',
    districts: [
      {
        value: 'Pune Municipal Corporation (PMC)',
        label: 'Pune Municipal Corporation (PMC)',
        wards: [
          { value: 'Ward 1 - Aundh - Baner', label: 'Ward 1 - Aundh - Baner' },
          { value: 'Ward 2 - Kothrud - Bawdhan', label: 'Ward 2 - Kothrud - Bawdhan' },
          { value: 'Ward 3 - Shivajinagar - Ghole Road', label: 'Ward 3 - Shivajinagar - Ghole Road' },
          { value: 'Ward 4 - Sinhagad Road', label: 'Ward 4 - Sinhagad Road' },
          { value: 'Ward 5 - Dhankawadi - Sahakarnagar', label: 'Ward 5 - Dhankawadi - Sahakarnagar' },
          { value: 'Ward 6 - Hadapsar - Mundhwa', label: 'Ward 6 - Hadapsar - Mundhwa' },
          { value: 'Ward 7 - Yerawada - Kalas - Dhanori', label: 'Ward 7 - Yerawada - Kalas - Dhanori' },
          { value: 'Ward 8 - Nagar Road - Vadgaonsheri', label: 'Ward 8 - Nagar Road - Vadgaonsheri' },
          { value: 'Ward 9 - Kasba - Vishrambaug Wada', label: 'Ward 9 - Kasba - Vishrambaug Wada' },
          { value: 'Ward 10 - Wanowrie - Ramtekadi', label: 'Ward 10 - Wanowrie - Ramtekadi' }
        ]
      },
      {
        value: 'Pimpri-Chinchwad Municipal Corporation (PCMC)',
        label: 'Pimpri-Chinchwad Municipal Corporation (PCMC)',
        wards: [
          { value: 'Zone A - Chinchwad - Akurdi', label: 'Zone A - Chinchwad - Akurdi' },
          { value: 'Zone B - Pimpri - Kalewadi', label: 'Zone B - Pimpri - Kalewadi' },
          { value: 'Zone C - Bhosari - Moshi', label: 'Zone C - Bhosari - Moshi' },
          { value: 'Zone D - Rahatni - Sangvi', label: 'Zone D - Rahatni - Sangvi' },
          { value: 'Zone E - Talawade - Chikhali', label: 'Zone E - Talawade - Chikhali' },
          { value: 'Zone F - Dighi - Charholi', label: 'Zone F - Dighi - Charholi' }
        ]
      }
    ]
  }
];
