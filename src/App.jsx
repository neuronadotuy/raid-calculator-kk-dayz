import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Grid,
  Box,
  Divider,
  Alert,
  Card,
  CardContent,
  Chip,
  Stack,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Link
} from '@mui/material';

// Dark theme configuration for better visibility
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9',
    },
    secondary: {
      main: '#f48fb1',
    },
    background: {
      default: '#1a1a1a',
      paper: '#2d2d2d',
    },
  },
});

// Door and gate requirements based on Karma Krew server data
const doorTypes = {
  'Vanilla Gate (Wood)': {
    '5.45x39': 500,
    '5.56x45': 550,
    '7.62x39': 400,
    '12 gauge': 150,
    '12 slugs': 350,
    '7.62x54': 250,
    '.308': 250,
    'Grenade': 20,
    'Landmine': 50,
    'Claymore': 10,
    'Plastic Explosive': 3
  },
  'Vanilla Gate (Metal)': {
    '5.45x39': 600,
    '5.56x45': 600,
    '7.62x39': 550,
    '12 gauge': 180,
    '12 slugs': 450,
    '7.62x54': 300,
    '.308': 300,
    'Grenade': 20,
    'Landmine': 60,
    'Claymore': 15,
    'Plastic Explosive': 3
  },
  'BF Single Door (Wood)': {
    '5.45x39': 500,
    '5.56x45': 500,
    '7.62x39': 450,
    '12 gauge': 250,
    '12 slugs': 650,
    '7.62x54': 200,
    '.308': 200,
    'Grenade': 22,
    'Landmine': 60,
    'Claymore': 14,
    'Plastic Explosive': 3
  },
  'BF Single Door (Metal)': {
    '5.45x39': 540,
    '5.56x45': 600,
    '7.62x39': 600,
    '12 gauge': 300,
    '12 slugs': 800,
    '7.62x54': 350,
    '.308': 350,
    'Grenade': 22,
    'Landmine': 60,
    'Claymore': 14,
    'Plastic Explosive': 3
  }
};

const ammoTypes = [
  { name: '5.45x39', image: '/images/Ammo_545x39.webp' },
  { name: '5.56x45', image: '/images/Ammo_556x45.webp' },
  { name: '7.62x39', image: '/images/Ammo_762x39.webp' },
  { name: '12 gauge', image: '/images/Ammo_12gaPellets.webp' },
  { name: '12 slugs', image: '/images/Ammo_12gaSlug.webp' },
  { name: '7.62x54', image: '/images/Ammo_762x54.webp' },
  { name: '.308', image: '/images/Ammo_308Win.webp' }
];

const explosiveTypes = [
  { name: 'Grenade', image: '/images/M67Grenade.webp' },
  { name: 'Landmine', image: '/images/LandMine.webp' },
  { name: 'Claymore', image: '/images/Claymore_29.webp' },
  { name: 'Plastic Explosive', image: '/images/Plastic_Explosive.webp' }
];

function App() {
  const [ammoInventory, setAmmoInventory] = useState({});

  const handleAmmoChange = (ammoType, value) => {
    const numValue = parseInt(value) || 0;
    setAmmoInventory(prev => ({
      ...prev,
      [ammoType]: numValue
    }));
  };

  // Try to combine different ammo types for maximum efficiency
  const calculateCombination = (requirements) => {
    let totalPower = 0;
    const usedAmmo = [];
    
    // Calculate the total "breaking power" across all ammo types
    Object.entries(ammoInventory).forEach(([ammoType, ammoCount]) => {
      if (ammoCount > 0 && requirements[ammoType]) {
        const powerContribution = ammoCount / requirements[ammoType];
        totalPower += powerContribution;
        usedAmmo.push({ 
          type: ammoType, 
          count: ammoCount, 
          requirement: requirements[ammoType] 
        });
      }
    });

    // Only show combination if we have multiple ammo types and can break at least one door
    if (totalPower >= 1 && usedAmmo.length > 1) {
      const doorsBreakable = Math.min(Math.floor(totalPower), 5);
      
      // Figure out how much of each ammo gets used
      const breakdown = usedAmmo.map(item => {
        const amountForDoors = Math.min(item.count, doorsBreakable * item.requirement);
        return {
          type: item.type,
          count: amountForDoors,
          remaining: item.count - amountForDoors
        };
      });

      return {
        isCombination: true,
        doorsBreakable,
        breakdown,
        totalPower: totalPower.toFixed(2)
      };
    }
    
    return null;
  };

  // Calculate what you can raid with your current inventory
  const calculateRaidableTargets = () => {
    const results = [];
    
    Object.entries(doorTypes).forEach(([doorName, requirements]) => {
      const raidOptions = [];
      
      // Check each ammo type individually
      Object.entries(ammoInventory).forEach(([ammoType, ammoCount]) => {
        if (ammoCount > 0 && requirements[ammoType]) {
          const doorsBreakable = Math.floor(ammoCount / requirements[ammoType]);
          
          if (doorsBreakable > 0) {
            const maxDoors = Math.min(doorsBreakable, 5); // Server max is 5 doors
            
            raidOptions.push({
              ammoType,
              isCombination: false,
              doorsBreakable: maxDoors,
              ammoNeeded: requirements[ammoType],
              totalAmmoUsed: maxDoors * requirements[ammoType],
              ammoRemaining: ammoCount - (maxDoors * requirements[ammoType]),
              breakdown: [{ type: ammoType, count: maxDoors * requirements[ammoType] }]
            });
          }
        }
      });

      // Check if combining all ammo gives better results
      const combinationOption = calculateCombination(requirements);
      if (combinationOption) {
        raidOptions.push(combinationOption);
      }

      if (raidOptions.length > 0) {
        results.push({
          doorType: doorName,
          options: raidOptions.sort((a, b) => b.doorsBreakable - a.doorsBreakable)
        });
      }
    });

    return results;
  };

  const raidResults = calculateRaidableTargets();
  const hasAmmo = Object.values(ammoInventory).some(count => count > 0);

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 3 }}>
            DayZ Karma Krew Raid Calculator
          </Typography>
          
          <Alert severity="info" sx={{ mb: 3 }}>
            Enter your ammunition and explosives inventory below. The calculator will show what you can raid (max 5 doors per base).
          </Alert>

          <Alert severity="warning" sx={{ mb: 3 }}>
            Numbers are rough estimates, not exact. Use this as a guide - actual results may vary slightly in-game.
          </Alert>

          <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>
            Ammunition
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2}>
            {ammoTypes.map((ammoType) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={ammoType.name}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {ammoType.image && (
                    <Box
                      component="img"
                      src={ammoType.image}
                      alt={ammoType.name}
                      sx={{
                        width: 48,
                        height: 48,
                        objectFit: 'contain',
                        borderRadius: 1,
                        bgcolor: 'rgba(255,255,255,0.05)',
                        p: 0.5
                      }}
                    />
                  )}
                  <TextField
                    fullWidth
                    label={ammoType.name}
                    type="number"
                    variant="outlined"
                    value={ammoInventory[ammoType.name] || ''}
                    onChange={(e) => handleAmmoChange(ammoType.name, e.target.value)}
                    InputProps={{
                      inputProps: { min: 0 }
                    }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>

          <Typography variant="h5" gutterBottom sx={{ mt: 5, mb: 2 }}>
            Explosives
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2}>
            {explosiveTypes.map((explosive) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={explosive.name}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {explosive.image && (
                    <Box
                      component="img"
                      src={explosive.image}
                      alt={explosive.name}
                      sx={{
                        width: 48,
                        height: 48,
                        objectFit: 'contain',
                        borderRadius: 1,
                        bgcolor: 'rgba(255,255,255,0.05)',
                        p: 0.5
                      }}
                    />
                  )}
                  <TextField
                    fullWidth
                    label={explosive.name}
                    type="number"
                    variant="outlined"
                    value={ammoInventory[explosive.name] || ''}
                    onChange={(e) => handleAmmoChange(explosive.name, e.target.value)}
                    InputProps={{
                      inputProps: { min: 0 }
                    }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {hasAmmo && (
          <Box>
            <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
              Raid Options
            </Typography>

            {raidResults.length === 0 ? (
              <Alert severity="warning">
                You don't have enough ammunition to break any doors. Check the requirements and add more ammo.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {raidResults.map((result) => (
                  <Grid item xs={12} md={6} key={result.doorType}>
                    <Card elevation={2}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="primary" sx={{ fontWeight: 'bold' }}>
                          {result.doorType}
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        
                        {result.options.map((option, idx) => (
                          <Box key={idx} sx={{ mb: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                            {option.isCombination ? (
                              // Combination option
                              <>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                  <Chip 
                                    label="COMBO" 
                                    color="warning" 
                                    size="small"
                                  />
                                  <Chip 
                                    label={`${option.doorsBreakable} door${option.doorsBreakable > 1 ? 's' : ''}`} 
                                    color="success"
                                    size="small"
                                  />
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 'bold' }}>
                                  Using all available ammo:
                                </Typography>
                                {option.breakdown.map((item, i) => (
                                  <Typography key={i} variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                    • {item.type}: {item.count} used ({item.remaining} left)
                                  </Typography>
                                ))}
                              </>
                            ) : (
                              // Single ammo type option
                              <>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                  <Chip 
                                    label={`${option.ammoType}`} 
                                    color="secondary" 
                                    size="small"
                                  />
                                  <Chip 
                                    label={`${option.doorsBreakable} door${option.doorsBreakable > 1 ? 's' : ''}`} 
                                    color="success"
                                    size="small"
                                  />
                                </Stack>
                                <Typography variant="body2" color="text.secondary">
                                  • Need: {option.ammoNeeded} per door
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  • Total used: {option.totalAmmoUsed}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  • Remaining: {option.ammoRemaining}
                                </Typography>
                              </>
                            )}
                          </Box>
                        ))}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {!hasAmmo && (
          <Alert severity="info">
            Enter your ammunition inventory above to see what you can raid.
          </Alert>
        )}

        <Box 
          component="footer" 
          sx={{ 
            mt: 8, 
            py: 3, 
            textAlign: 'center',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Made with ❤️ for the DayZ Karma Krew community
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            <Link
              href="https://github.com/neuronadotuy"
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              @neuronadotuy
            </Link>
          </Typography>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
