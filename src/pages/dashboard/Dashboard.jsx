
import { Box, Grid, Typography } from "@mui/material";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "./StatCard";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PeopleIcon from "@mui/icons-material/People";
import OpacityIcon from "@mui/icons-material/Opacity";
import PaymentsIcon from "@mui/icons-material/Payments";

import RevenueChart from "./RevenueChart";
import MilkChart from "./MilkChart";
import RecentActivity from "./RecentActivity";

import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState({
    todayMilkCollection: 0,
    todayRevenue: 0,
    totalFarmers: 0,
    pendingPayments: 0,
  });

  // Fetch Dashboard Data
  useEffect(() => {
    api
      .get("/dashboard")
      .then((response) => {
        setDashboard(response.data);
      })
      .catch((error) => {
        console.error("Dashboard API Error:", error);
      });
  }, []);

  return (
    <DashboardLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        {/* Welcome Heading */}

        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontSize: {
              xs: "1.5rem",
              sm: "1.8rem",
              md: "2.125rem",
            },
            mb: {
              xs: 2,
              sm: 3,
              md: 4,
            },
          }}
        >
          Welcome Back 👋
        </Typography>

        {/* Dashboard Summary Cards */}

        <Grid
          container
          spacing={{
            xs: 1.5,
            sm: 2,
            md: 3,
          }}
        >
          <Grid size={{ xs: 6, sm: 6, lg: 3 }} sx={{ minWidth: 0 }}>
            <StatCard
              title="Today's Collection"
              value={`${dashboard.todayMilkCollection} L`}
              color="#2563EB"
              icon={<OpacityIcon />}
            />
          </Grid>

          <Grid size={{ xs: 6, sm: 6, lg: 3 }} sx={{ minWidth: 0 }}>
            <StatCard
              title="Revenue"
              value={`₹${dashboard.todayRevenue}`}
              color="#10B981"
              icon={<CurrencyRupeeIcon />}
            />
          </Grid>

          <Grid size={{ xs: 6, sm: 6, lg: 3 }} sx={{ minWidth: 0 }}>
            <StatCard
              title="Farmers"
              value={dashboard.totalFarmers}
              color="#F59E0B"
              icon={<PeopleIcon />}
            />
          </Grid>

          <Grid size={{ xs: 6, sm: 6, lg: 3 }} sx={{ minWidth: 0 }}>
            <StatCard
              title="Pending Payments"
              value={dashboard.pendingPayments}
              color="#EF4444"
              icon={<PaymentsIcon />}
            />
          </Grid>
        </Grid>

        {/* Dashboard Charts */}

        <Grid
          container
          spacing={{
            xs: 1.5,
            sm: 2,
            md: 3,
          }}
          sx={{
            mt: {
              xs: 2,
              md: 3,
            },
          }}
        >
          <Grid
            size={{ xs: 12, lg: 6 }}
            sx={{ minWidth: 0 }}
          >
            <RevenueChart />
          </Grid>

          <Grid
            size={{ xs: 12, lg: 6 }}
            sx={{ minWidth: 0 }}
          >
            <MilkChart />
          </Grid>
        </Grid>

        {/* Recent Activity */}

        <Box
          sx={{
            mt: {
              xs: 2,
              md: 3,
            },
            width: "100%",
            minWidth: 0,
          }}
        >
          <RecentActivity />
        </Box>
      </Box>
    </DashboardLayout>
  );
}
