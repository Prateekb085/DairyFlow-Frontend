import { useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  TextField,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  LinearProgress,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import ScienceIcon from "@mui/icons-material/Science";
import RefreshIcon from "@mui/icons-material/Refresh";
import DownloadIcon from "@mui/icons-material/Download";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";

import FarmerLayout from "../../components/farmer/FarmerLayout";
import api from "../../services/api";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (date) =>
  date
    ? new Date(
        `${String(date).split("T")[0]}T00:00:00`
      ).toLocaleDateString("en-IN")
    : "-";

const getPaymentDate = (payment) =>
  String(
    payment.paidAt || payment.paymentDate || ""
  ).split("T")[0];

const getMethodLabel = (method) => {
  const labels = {
    CASH: "Cash",
    UPI: "UPI",
    BANK_TRANSFER: "Bank Transfer",
    RAZORPAY_TEST: "Razorpay (Test)",
  };

  return labels[method] || method || "-";
};

const getStatusLabel = (status) => {
  if (status === "PAID") return "Paid";
  if (status === "TEST_SUCCESS") return "Test Success";

  return status || "Unknown";
};

// Reusable Summary Card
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
        p: 3,
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 3,
        },
      }}
    >
      <Box
        sx={{
          bgcolor: `${color}18`,
          color,
          p: 1.5,
          borderRadius: 3,
          display: "inline-flex",
        }}
      >
        {icon}
      </Box>

      <Typography color="text.secondary" mt={2}>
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

export default function FarmerPayments() {
  const [dashboard, setDashboard] = useState(null);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState("ALL");
  const [paymentStatus, setPaymentStatus] =
    useState("ALL");
  const [searchText, setSearchText] = useState("");

  // Load Dashboard and Payment History
  const loadPayments = async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboardResponse, paymentResponse] =
        await Promise.all([
          api.get("/farmer-portal/dashboard"),
          api.get("/farmer-portal/payment-history"),
        ]);

      setDashboard(dashboardResponse.data);

      setPayments(
        Array.isArray(paymentResponse.data)
          ? paymentResponse.data
          : []
      );
    } catch {
      setDashboard(null);
      setPayments([]);
      setError("Unable to load payment details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const invalidDateRange =
    fromDate && toDate && fromDate > toDate;

  // Available payment methods from backend
  const availableMethods = [
    ...new Set(
      payments
        .map((payment) => payment.paymentMethod)
        .filter(Boolean)
    ),
  ];

  // Filter Payment History
  const filteredPayments = invalidDateRange
    ? []
    : payments.filter((payment) => {
        const date = getPaymentDate(payment);

        const matchesFrom =
          !fromDate || (date && date >= fromDate);

        const matchesTo =
          !toDate || (date && date <= toDate);

        const matchesMethod =
          paymentMethod === "ALL" ||
          payment.paymentMethod === paymentMethod;

        const matchesStatus =
          paymentStatus === "ALL" ||
          payment.paymentStatus === paymentStatus;

        const matchesSearch = String(
          payment.transactionReference || ""
        )
          .toLowerCase()
          .includes(searchText.trim().toLowerCase());

        return (
          matchesFrom &&
          matchesTo &&
          matchesMethod &&
          matchesStatus &&
          matchesSearch
        );
      });

  // Lifetime totals
  const totalEarnings = Number(
    dashboard?.totalEarnings || 0
  );

  const paidAmount = Number(
    dashboard?.paidAmount || 0
  );

  const pendingBalance = Number(
    dashboard?.pendingBalance || 0
  );

  const testPaidAmount = Number(
    dashboard?.testPaidAmount || 0
  );

  // Filtered actual payments
  const filteredActualPaid = filteredPayments
    .filter(
      (payment) => payment.paymentStatus === "PAID"
    )
    .reduce(
      (total, payment) =>
        total + Number(payment.totalAmount || 0),
      0
    );

  // Filtered test payments
  const filteredTestPaid = filteredPayments
    .filter(
      (payment) =>
        payment.paymentStatus === "TEST_SUCCESS" &&
        payment.paymentMethod === "RAZORPAY_TEST"
    )
    .reduce(
      (total, payment) =>
        total + Number(payment.totalAmount || 0),
      0
    );

  const paidPercentage =
    totalEarnings > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (paidAmount / totalEarnings) * 100
          )
        )
      : 0;

  // Reset Filters
  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setPaymentMethod("ALL");
    setPaymentStatus("ALL");
    setSearchText("");
  };

  // Export Filtered Payment History
  const exportCSV = () => {
    if (!filteredPayments.length) return;

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Payment ID",
      "From Date",
      "To Date",
      "Payment Date",
      "Amount",
      "Payment Method",
      "Status",
      "Transaction Reference",
      "Real Money Transferred",
    ];

    const rows = filteredPayments.map((payment) => [
      payment.id,
      payment.fromDate,
      payment.toDate,
      getPaymentDate(payment),
      payment.totalAmount,
      getMethodLabel(payment.paymentMethod),
      getStatusLabel(payment.paymentStatus),
      payment.transactionReference,
      payment.paymentStatus === "PAID"
        ? "Recorded as paid"
        : "No - Test Transaction",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map(escapeCSV).join(",")
      ),
    ].join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "DairyFlow_Payment_History.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // DataGrid Columns
  const columns = [
    {
      field: "id",
      headerName: "Payment ID",
      width: 110,
    },
    {
      field: "fromDate",
      headerName: "From Date",
      flex: 1,
      minWidth: 120,
      renderCell: (params) =>
        formatDate(params.row.fromDate),
    },
    {
      field: "toDate",
      headerName: "To Date",
      flex: 1,
      minWidth: 120,
      renderCell: (params) =>
        formatDate(params.row.toDate),
    },
    {
      field: "paymentDate",
      headerName: "Payment Date",
      flex: 1,
      minWidth: 140,
      sortable: false,
      renderCell: (params) =>
        formatDate(getPaymentDate(params.row)),
    },
    {
      field: "totalAmount",
      headerName: "Amount",
      type: "number",
      flex: 1,
      minWidth: 130,
      renderCell: (params) => (
        <Typography
          variant="body2"
          fontWeight={700}
          color={
            params.row.paymentStatus === "PAID"
              ? "success.main"
              : "info.main"
          }
        >
          {formatCurrency(params.row.totalAmount)}
        </Typography>
      ),
    },
    {
      field: "paymentMethod",
      headerName: "Payment Method",
      flex: 1,
      minWidth: 170,
      renderCell: (params) => (
        <Chip
          label={getMethodLabel(
            params.row.paymentMethod
          )}
          size="small"
          variant="outlined"
          color={
            params.row.paymentMethod ===
            "RAZORPAY_TEST"
              ? "info"
              : "primary"
          }
        />
      ),
    },
    {
      field: "paymentStatus",
      headerName: "Status",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => (
        <Chip
          label={getStatusLabel(
            params.row.paymentStatus
          )}
          color={
            params.row.paymentStatus === "PAID"
              ? "success"
              : params.row.paymentStatus ===
                "TEST_SUCCESS"
              ? "info"
              : "default"
          }
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      field: "transactionReference",
      headerName: "Transaction Reference",
      flex: 1,
      minWidth: 220,
      renderCell: (params) => (
        <Typography
          variant="caption"
          title={params.row.transactionReference || ""}
          sx={{
            fontFamily: "monospace",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {params.row.transactionReference || "-"}
        </Typography>
      ),
    },
  ];

  return (
    <FarmerLayout>
      <Stack spacing={3}>

        {/* Page Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{
            xs: "flex-start",
            sm: "center",
          }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={800}>
              Payment History
            </Typography>

            <Typography color="text.secondary" mt={1}>
              Track your earnings, payments and
              outstanding balance.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadPayments}
              disabled={loading}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              color="success"
              startIcon={<DownloadIcon />}
              onClick={exportCSV}
              disabled={
                loading ||
                !!error ||
                !filteredPayments.length
              }
            >
              Export CSV
            </Button>
          </Stack>
        </Stack>

        {loading ? (
          <Box
            sx={{
              minHeight: "60vh",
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
                onClick={loadPayments}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          <>

            {/* Reconciliation Warning */}
            {dashboard?.reconciliationRequired && (
              <Alert severity="warning">
                Your payment records require
                reconciliation. Please contact the
                dairy administrator.
              </Alert>
            )}

            {/* Summary Cards */}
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
                title="Total Earnings"
                value={formatCurrency(totalEarnings)}
                icon={<CurrencyRupeeIcon />}
                color="#2563EB"
                subtitle="Lifetime milk earnings"
              />

              <SummaryCard
                title="Actual Payments"
                value={formatCurrency(paidAmount)}
                icon={<AccountBalanceWalletIcon />}
                color="#16A34A"
                subtitle="Lifetime recorded payments"
              />

              <SummaryCard
                title="Pending Balance"
                value={
                  dashboard?.reconciliationRequired
                    ? "Review required"
                    : formatCurrency(pendingBalance)
                }
                icon={<PendingActionsIcon />}
                color="#D97706"
                subtitle="Outstanding actual balance"
              />

              <SummaryCard
                title="Test Payments"
                value={formatCurrency(testPaidAmount)}
                icon={<ScienceIcon />}
                color="#9333EA"
                subtitle="Razorpay test transactions only"
              />
            </Box>

            {/* Payment Progress */}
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

              <Typography
                variant="body2"
                color="text.secondary"
                mt={1}
              >
                Lifetime actual payment progress
              </Typography>

              {!dashboard?.reconciliationRequired && (
                <Box sx={{ mt: 3 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    mb={1}
                  >
                    <Typography fontWeight={600}>
                      {formatCurrency(paidAmount)} paid
                    </Typography>

                    <Typography
                      color="success.main"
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
                      height: 12,
                      borderRadius: 6,
                    }}
                  />

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    mt={2}
                  >
                    <Typography color="text.secondary">
                      Total Earnings
                    </Typography>

                    <Typography fontWeight={700}>
                      {formatCurrency(totalEarnings)}
                    </Typography>
                  </Stack>
                </Box>
              )}

              {testPaidAmount > 0 && (
                <Alert severity="info" sx={{ mt: 3 }}>
                  Razorpay test payments are for
                  demonstration purposes only.
                  No real money has been transferred.
                  These payments do not reduce your
                  actual pending balance.
                </Alert>
              )}
            </Paper>

            {/* Payment Filters */}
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
                mb={3}
              >
                Filter Payment Records
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    lg: "repeat(4, 1fr)",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  label="Payment From Date"
                  type="date"
                  value={fromDate}
                  onChange={(e) =>
                    setFromDate(e.target.value)
                  }
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />

                <TextField
                  label="Payment To Date"
                  type="date"
                  value={toDate}
                  onChange={(e) =>
                    setToDate(e.target.value)
                  }
                  InputLabelProps={{ shrink: true }}
                  error={!!invalidDateRange}
                  fullWidth
                />

                <TextField
                  select
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                  fullWidth
                >
                  <MenuItem value="ALL">
                    All Methods
                  </MenuItem>

                  {availableMethods.map((method) => (
                    <MenuItem
                      key={method}
                      value={method}
                    >
                      {getMethodLabel(method)}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Payment Status"
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value)
                  }
                  fullWidth
                >
                  <MenuItem value="ALL">
                    All Status
                  </MenuItem>

                  <MenuItem value="PAID">
                    Actual Paid
                  </MenuItem>

                  <MenuItem value="TEST_SUCCESS">
                    Test Success
                  </MenuItem>
                </TextField>

                <TextField
                  label="Search Transaction Reference"
                  value={searchText}
                  onChange={(e) =>
                    setSearchText(e.target.value)
                  }
                  fullWidth
                  sx={{
                    gridColumn: {
                      xs: "auto",
                      sm: "span 2",
                    },
                  }}
                />
              </Box>

              {invalidDateRange && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  From Date cannot be after To Date.
                </Alert>
              )}

              <Button
                variant="outlined"
                startIcon={<FilterAltOffIcon />}
                onClick={resetFilters}
                sx={{ mt: 2 }}
              >
                Reset Filters
              </Button>
            </Paper>

            {/* Payment History Table */}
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
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                justifyContent="space-between"
                alignItems={{
                  xs: "flex-start",
                  sm: "center",
                }}
                spacing={2}
                mb={3}
              >
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                  >
                    Payment Transactions
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Actual and verified test payments
                  </Typography>
                </Box>

                <Chip
                  label={`${filteredPayments.length} Records`}
                  color="success"
                  variant="outlined"
                />
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                  },
                  gap: 2,
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: "action.hover",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Filtered Actual Payments
                  </Typography>

                  <Typography
                    variant="h6"
                    color="success.main"
                    fontWeight={800}
                  >
                    {formatCurrency(filteredActualPaid)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: "action.hover",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Filtered Test Payments
                  </Typography>

                  <Typography
                    variant="h6"
                    color="info.main"
                    fontWeight={800}
                  >
                    {formatCurrency(filteredTestPaid)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ width: "100%", height: 520 }}>
                <DataGrid
                  rows={filteredPayments}
                  columns={columns}
                  pageSizeOptions={[5, 10, 20, 50]}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 10,
                      },
                    },
                  }}
                  disableRowSelectionOnClick
                  rowHeight={58}
                  sx={{
                    border: "none",
                    "& .MuiDataGrid-columnHeaderTitle": {
                      fontWeight: 700,
                    },
                    "& .MuiDataGrid-cell": {
                      display: "flex",
                      alignItems: "center",
                    },
                  }}
                />
              </Box>
            </Paper>
          </>
        )}
      </Stack>
    </FarmerLayout>
  );
}