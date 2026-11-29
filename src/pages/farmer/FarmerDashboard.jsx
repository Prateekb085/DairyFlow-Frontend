import { useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
  Alert,
  Button,
  CircularProgress,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import WaterDropIcon from "@mui/icons-material/WaterDrop";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import TodayIcon from "@mui/icons-material/Today";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AgricultureIcon from "@mui/icons-material/Agriculture";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import FarmerLayout from "../../components/farmer/FarmerLayout";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatMilk = (quantity) =>
  `${Number(quantity || 0).toFixed(2)} L`;

const formatDate = (date) =>
  date
    ? new Date(`${String(date).split("T")[0]}T00:00:00`)
        .toLocaleDateString("en-IN")
    : "-";

// Reusable summary card
function SummaryCard({ title, value, icon, color, subtitle }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 4,
        },
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box
          sx={{
            bgcolor: `${color}18`,
            color: color,
            p: 1.5,
            borderRadius: 3,
            display: "flex",
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Typography
        variant="body2"
        color="text.secondary"
        mt={2}
      >
        {title}
      </Typography>

      <Typography
        variant="h4"
        fontWeight={800}
        color={color}
        mt={1}
      >
        {value}
      </Typography>

      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        mt={1}
      >
        {subtitle}
      </Typography>
    </Paper>
  );
}

export default function FarmerDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [milkHistory, setMilkHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    setHistoryError("");

    try {
      const results = await Promise.allSettled([
        api.get("/farmer-portal/dashboard"),
        api.get("/farmer-portal/milk-history"),
      ]);

      if (results[0].status === "fulfilled") {
        setDashboard(results[0].value.data);
      } else {
        setDashboard(null);
        setError("Unable to load farmer dashboard.");
      }

      if (results[1].status === "fulfilled") {
        setMilkHistory(results[1].value.data || []);
      } else {
        setMilkHistory([]);
        setHistoryError("Unable to load milk history.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Generate last seven days of milk collection
  const weeklyData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date();

      date.setDate(date.getDate() - (6 - index));

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1)
        .padStart(2, "0");
      const day = String(date.getDate())
        .padStart(2, "0");

      const dateString = `${year}-${month}-${day}`;

      const quantity = milkHistory
        .filter(
          (entry) =>
            String(entry.collectionDate || "")
              .split("T")[0] === dateString
        )
        .reduce(
          (total, entry) =>
            total + Number(entry.quantity || 0),
          0
        );

      return {
        date: dateString,
        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        quantity,
      };
    }
  );

  const maxQuantity = Math.max(
    ...weeklyData.map((item) => item.quantity),
    1
  );

  const recentMilk = [...milkHistory]
    .sort((a, b) =>
      String(b.collectionDate || "").localeCompare(
        String(a.collectionDate || "")
      )
    )
    .slice(0, 5);

  const paidPercentage =
    Number(dashboard?.totalEarnings) > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (Number(dashboard?.paidAmount || 0) /
              Number(dashboard.totalEarnings)) *
              100
          )
        )
      : 0;

  return (
    <FarmerLayout>
      {loading ? (
        <Box
          sx={{
            minHeight: "70vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CircularProgress color="success" />
        </Box>
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={loadDashboard}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : (
        <Stack spacing={3}>

          {/* Welcome Banner */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              background:
                "linear-gradient(135deg, #14532D, #16A34A)",
              color: "#FFFFFF",
              overflow: "hidden",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box>
                <Chip
                  label={`Farmer Code: ${
                    dashboard?.farmerCode || "-"
                  }`}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.15)",
                    color: "#FFFFFF",
                    mb: 2,
                  }}
                />

                <Typography
                  variant="h4"
                  fontWeight={800}
                >
                  Welcome, {dashboard?.farmerName}!
                </Typography>

                <Typography
                  sx={{ mt: 1, opacity: 0.85 }}
                >
                  Track your milk collection, earnings
                  and payments in one place.
                </Typography>

                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={loadDashboard}
                  sx={{
                    mt: 3,
                    color: "#FFFFFF",
                    borderColor: "#FFFFFF",
                  }}
                >
                  Refresh Dashboard
                </Button>
              </Box>

              <AgricultureIcon
                sx={{
                  fontSize: 140,
                  opacity: 0.2,
                  display: {
                    xs: "none",
                    md: "block",
                  },
                }}
              />
            </Stack>
          </Paper>

          {/* Reconciliation Warning */}
          {dashboard?.reconciliationRequired && (
            <Alert severity="warning">
              Your payment records require
              reconciliation. Please contact the
              dairy administrator.
            </Alert>
          )}

          {/* Main Summary Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                xl: "repeat(4, 1fr)",
              },
              gap: 3,
            }}
          >
            <SummaryCard
              title="Total Milk Collection"
              value={formatMilk(dashboard?.totalMilk)}
              icon={<WaterDropIcon />}
              color="#2563EB"
              subtitle="Lifetime milk collection"
            />

            <SummaryCard
              title="Total Earnings"
              value={formatCurrency(
                dashboard?.totalEarnings
              )}
              icon={<CurrencyRupeeIcon />}
              color="#16A34A"
              subtitle="Lifetime milk earnings"
            />

            <SummaryCard
              title="Actual Payments"
              value={formatCurrency(
                dashboard?.paidAmount
              )}
              icon={<AccountBalanceWalletIcon />}
              color="#0891B2"
              subtitle="Actual payments received"
            />

            <SummaryCard
              title="Pending Balance"
              value={
                dashboard?.reconciliationRequired
                  ? "Review required"
                  : formatCurrency(
                      dashboard?.pendingBalance
                    )
              }
              icon={<PendingActionsIcon />}
              color="#D97706"
              subtitle="Outstanding actual balance"
            />
          </Box>

          {/* Today and Monthly Overview */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, 1fr)",
              },
              gap: 3,
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <TodayIcon color="primary" />

                <Typography
                  variant="h6"
                  fontWeight={700}
                >
                  Today's Collection
                </Typography>
              </Stack>

              <Stack
                direction="row"
                justifyContent="space-between"
                mt={3}
              >
                <Box>
                  <Typography color="text.secondary">
                    Milk Quantity
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="primary.main"
                  >
                    {formatMilk(dashboard?.todayMilk)}
                  </Typography>
                </Box>

                <Box textAlign="right">
                  <Typography color="text.secondary">
                    Earnings
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="success.main"
                  >
                    {formatCurrency(
                      dashboard?.todayEarnings
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <CalendarMonthIcon color="success" />

                <Typography
                  variant="h6"
                  fontWeight={700}
                >
                  This Month
                </Typography>
              </Stack>

              <Stack
                direction="row"
                justifyContent="space-between"
                mt={3}
              >
                <Box>
                  <Typography color="text.secondary">
                    Milk Quantity
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="primary.main"
                  >
                    {formatMilk(
                      dashboard?.monthlyMilk
                    )}
                  </Typography>
                </Box>

                <Box textAlign="right">
                  <Typography color="text.secondary">
                    Earnings
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="success.main"
                  >
                    {formatCurrency(
                      dashboard?.monthlyEarnings
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Box>

          {/* Charts and Payment Overview */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "2fr 1fr",
              },
              gap: 3,
            }}
          >
            {/* Weekly Milk Chart */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
              >
                Weekly Milk Collection
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Last 7 days collection in liters
              </Typography>

              {historyError ? (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {historyError}
                </Alert>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-around",
                    height: 250,
                    gap: 1,
                    mt: 3,
                  }}
                >
                  {weeklyData.map((item) => (
                    <Box
                      key={item.date}
                      sx={{
                        flex: 1,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        minWidth: 0,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        mb={1}
                      >
                        {item.quantity.toFixed(1)}
                      </Typography>

                      <Box
                        title={`${item.date}: ${
                          item.quantity
                        } L`}
                        sx={{
                          width: "70%",
                          maxWidth: 48,
                          height: `${
                            (item.quantity /
                              maxQuantity) *
                            185
                          }px`,
                          bgcolor: "#16A34A",
                          borderRadius: "8px 8px 0 0",
                          transition: "0.3s",
                          "&:hover": {
                            bgcolor: "#15803D",
                          },
                        }}
                      />

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        mt={1}
                      >
                        {item.day}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </Paper>

            {/* Payment Overview */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
              >
                Payment Overview
              </Typography>

              <Stack spacing={3} mt={3}>
                <Box>
                  <Typography color="text.secondary">
                    Total Earnings
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={800}
                  >
                    {formatCurrency(
                      dashboard?.totalEarnings
                    )}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="success.main">
                    Actual Paid
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={800}
                    color="success.main"
                  >
                    {formatCurrency(
                      dashboard?.paidAmount
                    )}
                  </Typography>
                </Box>

                {!dashboard?.reconciliationRequired && (
                  <Box>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      mb={1}
                    >
                      <Typography variant="body2">
                        Payment Progress
                      </Typography>

                      <Typography
                        variant="body2"
                        fontWeight={700}
                      >
                        {paidPercentage.toFixed(1)}%
                      </Typography>
                    </Stack>

                    <LinearProgress
                      variant="determinate"
                      value={paidPercentage}
                      color="success"
                      sx={{
                        height: 10,
                        borderRadius: 5,
                      }}
                    />
                  </Box>
                )}

                {Number(
                  dashboard?.testPaidAmount || 0
                ) > 0 && (
                  <Alert severity="info">
                    Test Payments:{" "}
                    {formatCurrency(
                      dashboard.testPaidAmount
                    )}
                    <br />
                    No real money transferred.
                  </Alert>
                )}

                <Button
                  variant="outlined"
                  color="success"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() =>
                    navigate("/farmer/payments")
                  }
                >
                  View Payments
                </Button>
              </Stack>
            </Paper>
          </Box>

          {/* Recent Milk Collection */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={3}
              flexWrap="wrap"
              gap={2}
            >
              <Box>
                <Typography
                  variant="h6"
                  fontWeight={700}
                >
                  Recent Milk Collection
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Your latest milk collection records
                </Typography>
              </Box>

              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() =>
                  navigate("/farmer/milk-history")
                }
              >
                View All
              </Button>
            </Stack>

            {historyError ? (
              <Alert severity="error">
                {historyError}
              </Alert>
            ) : (
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Shift</TableCell>
                      <TableCell>Milk Type</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Fat</TableCell>
                      <TableCell>Rate</TableCell>
                      <TableCell>Amount</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {recentMilk.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          align="center"
                        >
                          No milk collection records
                          found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      recentMilk.map((entry, index) => (
                        <TableRow key={index} hover>
                          <TableCell>
                            {formatDate(
                              entry.collectionDate
                            )}
                          </TableCell>

                          <TableCell>
                            <Chip
                              label={entry.shift || "-"}
                              size="small"
                              color={
                                entry.shift
                                  ?.toUpperCase() ===
                                "MORNING"
                                  ? "warning"
                                  : "primary"
                              }
                              variant="outlined"
                            />
                          </TableCell>

                          <TableCell>
                            {entry.milkType}
                          </TableCell>

                          <TableCell>
                            {formatMilk(entry.quantity)}
                          </TableCell>

                          <TableCell>
                            {entry.fat}%
                          </TableCell>

                          <TableCell>
                            {formatCurrency(
                              entry.ratePerLiter
                            )}
                          </TableCell>

                          <TableCell
                            sx={{
                              fontWeight: 700,
                              color: "success.main",
                            }}
                          >
                            {formatCurrency(
                              entry.totalAmount
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Stack>
      )}
    </FarmerLayout>
  );
}