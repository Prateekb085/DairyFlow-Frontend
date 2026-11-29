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
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import WaterDropIcon from "@mui/icons-material/WaterDrop";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ScienceIcon from "@mui/icons-material/Science";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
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

function SummaryCard({ title, value, icon, color }) {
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
    </Paper>
  );
}

export default function FarmerMilkHistory() {
  const [milkHistory, setMilkHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [shift, setShift] = useState("ALL");
  const [milkType, setMilkType] = useState("ALL");

  // Load milk collection history
  const loadMilkHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/farmer-portal/milk-history"
      );

      setMilkHistory(response.data || []);
    } catch {
      setMilkHistory([]);
      setError("Unable to load milk collection history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMilkHistory();
  }, []);

  const invalidDateRange =
    fromDate && toDate && fromDate > toDate;

  // Filter milk records
  const filteredHistory = invalidDateRange
    ? []
    : milkHistory.filter((entry) => {
        const date = String(
          entry.collectionDate || ""
        ).split("T")[0];

        const matchesFrom =
          !fromDate || date >= fromDate;

        const matchesTo =
          !toDate || date <= toDate;

        const matchesShift =
          shift === "ALL" ||
          entry.shift?.toUpperCase() === shift;

        const matchesMilkType =
          milkType === "ALL" ||
          entry.milkType?.toUpperCase() === milkType;

        return (
          matchesFrom &&
          matchesTo &&
          matchesShift &&
          matchesMilkType
        );
      });

  // Calculate filtered totals
  const totalQuantity = filteredHistory.reduce(
    (total, entry) =>
      total + Number(entry.quantity || 0),
    0
  );

  const totalEarnings = filteredHistory.reduce(
    (total, entry) =>
      total + Number(entry.totalAmount || 0),
    0
  );

  // Quantity-weighted average fat
  const validFatRecords = filteredHistory.filter(
    (entry) =>
      entry.fat != null &&
      Number.isFinite(Number(entry.fat)) &&
      Number(entry.quantity) > 0
  );

  const fatQuantity = validFatRecords.reduce(
    (total, entry) =>
      total + Number(entry.quantity),
    0
  );

  const averageFat =
    fatQuantity > 0
      ? validFatRecords.reduce(
          (total, entry) =>
            total +
            Number(entry.fat) *
              Number(entry.quantity),
          0
        ) / fatQuantity
      : null;

  // Reset filters
  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setShift("ALL");
    setMilkType("ALL");
  };

  // Export filtered records to CSV
  const exportCSV = () => {
    if (!filteredHistory.length) return;

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Prevent spreadsheet formula injection
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Date",
      "Shift",
      "Milk Type",
      "Quantity (L)",
      "Fat (%)",
      "Rate Per Liter",
      "Total Amount",
    ];

    const rows = filteredHistory.map((entry) => [
      entry.collectionDate,
      entry.shift,
      entry.milkType,
      entry.quantity,
      entry.fat,
      entry.ratePerLiter,
      entry.totalAmount,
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
    link.download = "DairyFlow_Milk_History.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      field: "collectionDate",
      headerName: "Collection Date",
      flex: 1,
      minWidth: 140,
      renderCell: (params) =>
        formatDate(params.row.collectionDate),
    },
    {
      field: "shift",
      headerName: "Shift",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params.row.shift || "-"}
          size="small"
          color={
            params.row.shift?.toUpperCase() ===
            "MORNING"
              ? "warning"
              : "primary"
          }
          variant="outlined"
        />
      ),
    },
    {
      field: "milkType",
      headerName: "Milk Type",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params.row.milkType || "-"}
          size="small"
          color={
            params.row.milkType?.toUpperCase() ===
            "COW"
              ? "success"
              : "secondary"
          }
          variant="outlined"
        />
      ),
    },
    {
      field: "quantity",
      headerName: "Quantity",
      type: "number",
      flex: 1,
      minWidth: 110,
      renderCell: (params) =>
        `${Number(
          params.row.quantity || 0
        ).toFixed(2)} L`,
    },
    {
      field: "fat",
      headerName: "Fat %",
      type: "number",
      flex: 1,
      minWidth: 90,
      renderCell: (params) =>
        params.row.fat == null
          ? "-"
          : `${Number(params.row.fat).toFixed(2)}%`,
    },
    {
      field: "ratePerLiter",
      headerName: "Rate / L",
      type: "number",
      flex: 1,
      minWidth: 110,
      renderCell: (params) =>
        formatCurrency(params.row.ratePerLiter),
    },
    {
      field: "totalAmount",
      headerName: "Total Amount",
      type: "number",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => (
        <Typography
          fontWeight={700}
          color="success.main"
          variant="body2"
        >
          {formatCurrency(params.row.totalAmount)}
        </Typography>
      ),
    },
  ];

  const rows = filteredHistory.map((entry, index) => ({
    ...entry,
    id: index + 1,
  }));

  return (
    <FarmerLayout>
      <Stack spacing={3}>

        {/* Page Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={800}>
              Milk Collection History
            </Typography>

            <Typography color="text.secondary" mt={1}>
              View and track your daily milk collection
              records.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadMilkHistory}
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
                !filteredHistory.length
              }
            >
              Export CSV
            </Button>
          </Stack>
        </Stack>

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "60vh",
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
                onClick={loadMilkHistory}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          <>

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
                title="Total Milk"
                value={`${totalQuantity.toFixed(2)} L`}
                icon={<WaterDropIcon />}
                color="#2563EB"
              />

              <SummaryCard
                title="Total Earnings"
                value={formatCurrency(totalEarnings)}
                icon={<CurrencyRupeeIcon />}
                color="#16A34A"
              />

              <SummaryCard
                title="Average Fat"
                value={
                  averageFat == null
                    ? "-"
                    : `${averageFat.toFixed(2)}%`
                }
                icon={<ScienceIcon />}
                color="#9333EA"
              />

              <SummaryCard
                title="Total Entries"
                value={filteredHistory.length}
                icon={<ReceiptLongIcon />}
                color="#D97706"
              />
            </Box>

            {/* Filters */}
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
                Filter Milk Records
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
                  label="From Date"
                  type="date"
                  value={fromDate}
                  onChange={(e) =>
                    setFromDate(e.target.value)
                  }
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />

                <TextField
                  label="To Date"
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
                  label="Shift"
                  value={shift}
                  onChange={(e) =>
                    setShift(e.target.value)
                  }
                  fullWidth
                >
                  <MenuItem value="ALL">
                    All Shifts
                  </MenuItem>
                  <MenuItem value="MORNING">
                    Morning
                  </MenuItem>
                  <MenuItem value="EVENING">
                    Evening
                  </MenuItem>
                </TextField>

                <TextField
                  select
                  label="Milk Type"
                  value={milkType}
                  onChange={(e) =>
                    setMilkType(e.target.value)
                  }
                  fullWidth
                >
                  <MenuItem value="ALL">
                    All Types
                  </MenuItem>
                  <MenuItem value="COW">
                    Cow Milk
                  </MenuItem>
                  <MenuItem value="BUFFALO">
                    Buffalo Milk
                  </MenuItem>
                </TextField>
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

            {/* Milk History Table */}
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
              >
                <Typography
                  variant="h6"
                  fontWeight={700}
                >
                  Milk Collection Records
                </Typography>

                <Chip
                  label={`${filteredHistory.length} Records`}
                  color="success"
                  variant="outlined"
                />
              </Stack>

              <Box sx={{ width: "100%", height: 530 }}>
                <DataGrid
                  rows={rows}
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