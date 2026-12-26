
import {
  Card,
  CardContent,
  Typography,
  Box,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { BarChart } from "@mui/x-charts/BarChart";

export default function MilkChart() {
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
          Milk Collection
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Sample data (Litres)
        </Typography>

        <Box sx={{ width: "100%", minWidth: 0, mt: 1 }}>
          <BarChart
            xAxis={[
              {
                scaleType: "band",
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
                width: isMobile ? 35 : 50,
                tickLabelStyle: {
                  fontSize: isMobile ? 10 : 12,
                },
              },
            ]}
            series={[
              {
                data: [
                  180, 220, 200, 260,
                  240, 300, 320,
                ],
                color: theme.palette.success.main,
              },
            ]}
            height={isMobile ? 230 : 300}
            margin={{
              top: 15,
              right: isMobile ? 10 : 20,
              bottom: 10,
              left: 5,
            }}
            borderRadius={4}
            grid={{ horizontal: true }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
