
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
  Divider,
  useTheme,
  useMediaQuery,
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

// Formatting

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
    ? new Date(
        `${String(date).split("T")[0]}T00:00:00`
      ).toLocaleDateString("en-IN")
    : "-";

const panelStyle = {
  p: { xs: 1.75, sm: 2.5, md: 3 },
  borderRadius: { xs: "16px", md: "20px" },
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
  backgroundImage: "none",
  minWidth: 0,
  boxSizing: "border-box",
};

// Responsive Summary Card

function SummaryCard({
  title,
  value,
  icon,
  color,
  subtitle,
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        ...panelStyle,

        p: { xs: 1.5, sm: 2, md: 3 },

        height: "100%",

        transition: "0.25s",

        "@media (hover: hover)": {
          "&:hover": {
            transform: "translateY(-3px)",
            boxShadow: 3,
          },
        },
      }}
    >
      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "flex-end",
          sm: "flex-start",
        }}
      >
        <Box
          sx={{
            bgcolor: `${color}18`,
            color,
            width: { xs: 34, md: 48 },
            height: { xs: 34, md: 48 },
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,

            "& .MuiSvgIcon-root": {
              fontSize: {
                xs: 20,
                md: 26,
              },
            },
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Typography
        color="text.secondary"
        sx={{
          mt: { xs: 1, md: 2 },

          fontSize: {
            xs: "0.75rem",
            md: "0.875rem",
          },

          lineHeight: 1.5,
        }}
      >
        {title}
      </Typography>

      <Typography
        fontWeight={800}
        color={color}
        sx={{
          mt: 0.75,

          fontSize: {
            xs: "1.25rem",
            sm: "1.6rem",
            md: "1.9rem",
          },

          lineHeight: 1.3,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: "block",
          mt: 0.75,

          fontSize: {
            xs: "0.65rem",
            md: "0.75rem",
          },

          lineHeight: 1.5,
        }}
      >
        {subtitle}
      </Typography>
    </Paper>
  );
}

// Today and Monthly Collection Card

function CollectionCard({
  title,
  icon,
  quantity,
  earnings,
}) {
  return (
    <Paper elevation={0} sx={panelStyle}>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        {icon}

        <Typography
          fontWeight={700}
          sx={{
            fontSize: {
              xs: "1rem",
              md: "1.2rem",
            },
          }}
        >
          {title}
        </Typography>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2, minmax(0, 1fr))",

          gap: 1.5,
          mt: { xs: 2, md: 3 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="body2"
            color="text.secondary"
          >
            Milk Quantity
          </Typography>

          <Typography
            fontWeight={800}
            color="primary.main"
            sx={{
              fontSize: {
                xs: "1.3rem",
                md: "2rem",
              },
              overflowWrap: "anywhere",
              mt: 0.5,
            }}
          >
            {formatMilk(quantity)}
          </Typography>
        </Box>

        <Box
          sx={{
            minWidth: 0,
            textAlign: "right",
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
          >
            Earnings
          </Typography>

          <Typography
            fontWeight={800}
            color="success.main"
            sx={{
              fontSize: {
                xs: "1.3rem",
                md: "2rem",
              },
              overflowWrap: "anywhere",
              mt: 0.5,
            }}
          >
            {formatCurrency(earnings)}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}

// Mobile Milk Record Field

function RecordField({ label, value, color }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="caption"
        color="text.secondary"
      >
        {label}
      </Typography>

      <Typography
        variant="body2"
        fontWeight={700}
        color={color || "text.primary"}
        sx={{
          mt: 0.25,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

// Mobile Recent Milk Card

function MobileMilkCard({ entry }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: "12px",
        backgroundImage: "none",
        minWidth: 0,
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={1}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ minWidth: 0 }}
        >
          <WaterDropIcon
            color="primary"
            fontSize="small"
          />

          <Typography
            variant="body2"
            fontWeight={700}
          >
            {formatDate(entry.collectionDate)}
          </Typography>
        </Stack>

        <Chip
          label={entry.shift || "-"}
          size="small"
          color={
            entry.shift?.toUpperCase() ===
            "MORNING"
              ? "warning"
              : "primary"
          }
          variant="outlined"
          sx={{ fontSize: "0.65rem" }}
        />
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2, minmax(0, 1fr))",

          gap: 1.5,
        }}
      >
        <RecordField
          label="Milk Type"
          value={entry.milkType || "-"}
        />

        <RecordField
          label="Quantity"
          value={formatMilk(entry.quantity)}
        />

        <RecordField
          label="Fat"
          value={
            entry.fat == null
              ? "-"
              : `${entry.fat}%`
          }
        />

        <RecordField
          label="Rate / L"
          value={formatCurrency(
            entry.ratePerLiter
          )}
        />
      </Box>

      <Divider sx={{ my: 1.5 }} />

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={1}
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Total Amount
        </Typography>

        <Typography
          fontWeight={800}
          color="success.main"
          sx={{
            fontSize: "1.1rem",
            overflowWrap: "anywhere",
          }}
        >
          {formatCurrency(entry.totalAmount)}
        </Typography>
      </Stack>
    </Paper>
  );
}

// Main Farmer Dashboard

export default function FarmerDashboard() {
  const navigate = useNavigate();
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const isDark = theme.palette.mode === "dark";

  const [dashboard, setDashboard] =
    useState(null);

  const [milkHistory, setMilkHistory] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [historyError, setHistoryError] =
    useState("");

  // Load Dashboard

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

        setError(
          "Unable to load farmer dashboard."
        );
      }

      if (
        results[1].status === "fulfilled" &&
        Array.isArray(results[1].value.data)
      ) {
        setMilkHistory(
          results[1].value.data
        );
      } else {
        setMilkHistory([]);

        setHistoryError(
          "Unable to load milk history."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Generate Last Seven Days Milk Collection

  const weeklyData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date();

      date.setDate(
        date.getDate() - (6 - index)
      );

      const year = date.getFullYear();

      const month = String(
        date.getMonth() + 1
      ).padStart(2, "0");

      const day = String(
        date.getDate()
      ).padStart(2, "0");

      const dateString =
        `${year}-${month}-${day}`;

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
    ...weeklyData.map(
      (item) => item.quantity
    ),
    1
  );

  // Latest Five Milk Records

  const recentMilk = [...milkHistory]
    .sort((a, b) =>
      String(b.collectionDate || "")
        .localeCompare(
          String(a.collectionDate || "")
        )
    )
    .slice(0, 5);

  // Actual Payment Percentage

  const paidPercentage =
    Number(dashboard?.totalEarnings) > 0
      ? Math.min(
          100,
          Math.max(
            0,

            (Number(
              dashboard?.paidAmount || 0
            ) /
              Number(
                dashboard.totalEarnings
              )) *
              100
          )
        )
      : 0;

  return (
    <FarmerLayout>
      {loading ? (
        <Box
          sx={{
            minHeight: "65vh",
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
        <Stack
          spacing={{ xs: 1.75, md: 3 }}
          sx={{
            width: "100%",
            minWidth: 0,
          }}
        >
          {/* Welcome Banner */}

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3, md: 4 },

              borderRadius: {
                xs: "16px",
                md: "20px",
              },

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
              gap={2}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Chip
                  label={`Farmer Code: ${
                    dashboard?.farmerCode || "-"
                  }`}
                  size={isMobile ? "small" : "medium"}
                  sx={{
                    bgcolor:
                      "rgba(255,255,255,0.15)",

                    color: "#FFFFFF",
                    mb: 1.5,
                    maxWidth: "100%",
                  }}
                />

                <Typography
                  fontWeight={800}
                  sx={{
                    fontSize: {
                      xs: "1.4rem",
                      sm: "1.8rem",
                      md: "2.125rem",
                    },

                    lineHeight: 1.3,
                    overflowWrap: "anywhere",
                  }}
                >
                  Welcome,{" "}
                  {dashboard?.farmerName || "Farmer"}!
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    opacity: 0.9,

                    fontSize: {
                      xs: "0.8rem",
                      md: "1rem",
                    },

                    lineHeight: 1.6,
                  }}
                >
                  Track your milk collection,
                  earnings and payments in one
                  place.
                </Typography>

                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={loadDashboard}
                  sx={{
                    mt: 2,
                    minHeight: 42,
                    color: "#FFFFFF",

                    borderColor:
                      "rgba(255,255,255,0.8)",

                    borderRadius: "10px",
                    textTransform: "none",

                    fontSize: {
                      xs: "0.75rem",
                      md: "0.875rem",
                    },

                    "&:hover": {
                      borderColor: "#FFFFFF",

                      bgcolor:
                        "rgba(255,255,255,0.1)",
                    },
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
              reconciliation. Please contact
              the dairy administrator.
            </Alert>
          )}

          {/* Main Summary Cards */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                xl: "repeat(4, minmax(0, 1fr))",
              },

              gap: {
                xs: 1.25,
                sm: 2,
                md: 3,
              },
            }}
          >
            <SummaryCard
              title="Total Milk Collection"
              value={formatMilk(
                dashboard?.totalMilk
              )}
              icon={<WaterDropIcon />}
              color={
                isDark ? "#60A5FA" : "#2563EB"
              }
              subtitle="Lifetime milk collection"
            />

            <SummaryCard
              title="Total Earnings"
              value={formatCurrency(
                dashboard?.totalEarnings
              )}
              icon={<CurrencyRupeeIcon />}
              color={
                isDark ? "#4ADE80" : "#16A34A"
              }
              subtitle="Lifetime milk earnings"
            />

            <SummaryCard
              title="Actual Payments"
              value={formatCurrency(
                dashboard?.paidAmount
              )}
              icon={<AccountBalanceWalletIcon />}
              color={
                isDark ? "#22D3EE" : "#0891B2"
              }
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
              color={
                isDark ? "#FBBF24" : "#D97706"
              }
              subtitle="Outstanding actual balance"
            />
          </Box>

          {/* Today and Monthly Overview */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                md: "repeat(2, minmax(0, 1fr))",
              },

              gap: {
                xs: 1.5,
                md: 3,
              },
            }}
          >
            <CollectionCard
              title="Today's Collection"
              icon={<TodayIcon color="primary" />}
              quantity={dashboard?.todayMilk}
              earnings={dashboard?.todayEarnings}
            />

            <CollectionCard
              title="This Month"
              icon={
                <CalendarMonthIcon color="success" />
              }
              quantity={dashboard?.monthlyMilk}
              earnings={
                dashboard?.monthlyEarnings
              }
            />
          </Box>

          {/* Charts and Payment Overview */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                lg: "minmax(0, 2fr) minmax(0, 1fr)",
              },

              gap: {
                xs: 1.5,
                md: 3,
              },
            }}
          >
            {/* Weekly Milk Collection */}

            <Paper
              elevation={0}
              sx={panelStyle}
            >
              <Typography
                fontWeight={700}
                sx={{
                  fontSize: {
                    xs: "1rem",
                    md: "1.2rem",
                  },
                }}
              >
                Weekly Milk Collection
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Last 7 days collection in liters
              </Typography>

              {historyError ? (
                <Alert
                  severity="error"
                  sx={{ mt: 2 }}
                >
                  {historyError}
                </Alert>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-around",

                    height: {
                      xs: 205,
                      md: 250,
                    },

                    gap: {
                      xs: 0.5,
                      md: 1,
                    },

                    mt: 2,
                    minWidth: 0,
                  }}
                >
                  {weeklyData.map((item) => (
                    <Box
                      key={item.date}
                      sx={{
                        flex: 1,
                        height: "100%",
                        display: "flex",

                        flexDirection:
                          "column",

                        alignItems: "center",

                        justifyContent:
                          "flex-end",

                        minWidth: 0,
                      }}
                    >
                      <Typography
                        fontWeight={700}
                        sx={{
                          mb: 1,

                          fontSize: {
                            xs: "0.65rem",
                            md: "0.8rem",
                          },

                          overflowWrap:
                            "anywhere",
                        }}
                      >
                        {item.quantity.toFixed(1)}
                      </Typography>

                      <Box
                        title={`${item.date}: ${item.quantity} L`}
                        sx={{
                          width: "75%",
                          maxWidth: 48,

                          height: {
                            xs: `${
                              (item.quantity /
                                maxQuantity) *
                              145
                            }px`,

                            md: `${
                              (item.quantity /
                                maxQuantity) *
                              185
                            }px`,
                          },

                          bgcolor: "#16A34A",

                          borderRadius:
                            "6px 6px 0 0",

                          transition: "0.3s",

                          "&:hover": {
                            bgcolor: "#15803D",
                          },
                        }}
                      />

                      <Typography
                        color="text.secondary"
                        sx={{
                          mt: 1,

                          fontSize: {
                            xs: "0.65rem",
                            md: "0.75rem",
                          },
                        }}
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
              sx={panelStyle}
            >
              <Typography
                fontWeight={700}
                sx={{
                  fontSize: {
                    xs: "1rem",
                    md: "1.2rem",
                  },
                }}
              >
                Payment Overview
              </Typography>

              <Stack
                spacing={{ xs: 2, md: 3 }}
                mt={2}
              >
                <Box
                  sx={{
                    display: "grid",

                    gridTemplateColumns: {
                      xs: "repeat(2, minmax(0, 1fr))",
                      lg: "minmax(0, 1fr)",
                    },

                    gap: 2,
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Total Earnings
                    </Typography>

                    <Typography
                      fontWeight={800}
                      sx={{
                        fontSize: {
                          xs: "1.25rem",
                          md: "1.5rem",
                        },

                        overflowWrap:
                          "anywhere",

                        mt: 0.5,
                      }}
                    >
                      {formatCurrency(
                        dashboard?.totalEarnings
                      )}
                    </Typography>
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      color="success.main"
                    >
                      Actual Paid
                    </Typography>

                    <Typography
                      fontWeight={800}
                      color="success.main"
                      sx={{
                        fontSize: {
                          xs: "1.25rem",
                          md: "1.5rem",
                        },

                        overflowWrap:
                          "anywhere",

                        mt: 0.5,
                      }}
                    >
                      {formatCurrency(
                        dashboard?.paidAmount
                      )}
                    </Typography>
                  </Box>
                </Box>

                {!dashboard?.reconciliationRequired && (
                  <Box>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      mb={1}
                      gap={1}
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
                        height: 8,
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
                  fullWidth
                  sx={{
                    minHeight: 44,
                    borderRadius: "10px",
                    textTransform: "none",
                  }}
                >
                  View Payments
                </Button>
              </Stack>
            </Paper>
          </Box>

          {/* Recent Milk Collection */}

          <Paper
            elevation={0}
            sx={panelStyle}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
              gap={1}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  fontWeight={700}
                  sx={{
                    fontSize: {
                      xs: "1rem",
                      md: "1.2rem",
                    },
                  }}
                >
                  Recent Milk Collection
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{
                    fontSize: {
                      xs: "0.75rem",
                      md: "0.875rem",
                    },

                    mt: 0.5,
                  }}
                >
                  Your latest milk collection
                  records
                </Typography>
              </Box>

              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() =>
                  navigate("/farmer/milk-history")
                }
                sx={{
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",

                  fontSize: {
                    xs: "0.75rem",
                    md: "0.875rem",
                  },
                }}
              >
                View All
              </Button>
            </Stack>

            {historyError ? (
              <Alert severity="error">
                {historyError}
              </Alert>
            ) : recentMilk.length === 0 ? (
              <Box
                sx={{
                  py: 4,
                  textAlign: "center",
                }}
              >
                <WaterDropIcon
                  sx={{
                    fontSize: 38,
                    color: "text.disabled",
                    mb: 1,
                  }}
                />

                <Typography color="text.secondary">
                  No milk collection records found.
                </Typography>
              </Box>
            ) : isMobile ? (
              // Mobile Record Cards

              <Stack spacing={1.25}>
                {recentMilk.map((entry, index) => (
                  <MobileMilkCard
                    key={entry.id ?? index}
                    entry={entry}
                  />
                ))}
              </Stack>
            ) : (
              // Desktop Table

              <TableContainer
                sx={{
                  width: "100%",
                  maxWidth: "100%",
                  overflowX: "auto",
                }}
              >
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
                    {recentMilk.map((entry, index) => (
                      <TableRow
                        key={entry.id ?? index}
                        hover
                      >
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
                          {entry.milkType || "-"}
                        </TableCell>

                        <TableCell>
                          {formatMilk(
                            entry.quantity
                          )}
                        </TableCell>

                        <TableCell>
                          {entry.fat == null
                            ? "-"
                            : `${entry.fat}%`}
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
                    ))}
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
