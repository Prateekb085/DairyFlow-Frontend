
import {
  Card,
  CardContent,
  Typography,
  Box,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { LineChart } from "@mui/x-charts/LineChart";

export default function RevenueChart() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        minWidth: 0,
        height: "100%",
        boxSizing: "border-box",
        borderRadius: {
          xs: "16px",
          md: "20px",
        },
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        backgroundImage: "none",
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, sm: 2, md: 3 },
          "&:last-child": {
            pb: { xs: 1.5, sm: 2, md: 3 },
          },
        }}
      >
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            fontSize: {
              xs: "1rem",
              md: "1.25rem",
            },
            mb: 0.5,
          }}
        >
          Revenue (Last 7 Days)
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Sample data
        </Typography>

        <Box sx={{ width: "100%", minWidth: 0, mt: 1 }}>
          <LineChart
            xAxis={[
              {
                scaleType: "point",
                data: [
                  "Mon", "Tue", "Wed", "Thu",
                  "Fri", "Sat", "Sun",
                ],
                tickLabelStyle: {
                  fontSize: isMobile ? 10 : 12,
                },
              },
            ]}
            yAxis={[
              {
                width: isMobile ? 42 : 65,
                tickLabelStyle: {
                  fontSize: isMobile ? 10 : 12,
                },
                valueFormatter: (value) =>
                  isMobile && value >= 1000
                    ? `${value / 1000}k`
                    : `${value}`,
              },
            ]}
            series={[
              {
                data: [
                  12000, 18000, 15000, 22000,
                  19000, 25000, 28000,
                ],
                color: theme.palette.primary.main,
                showMark: !isMobile,
              },
            ]}
            height={isMobile ? 230 : 300}
            margin={{
              top: 15,
              right: isMobile ? 10 : 20,
              bottom: 10,
              left: 5,
            }}
            grid={{ horizontal: true }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
