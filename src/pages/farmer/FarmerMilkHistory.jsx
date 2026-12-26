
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
  Pagination,
  Divider,
  useTheme,
  useMediaQuery,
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

// Formatting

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

const formatMilk = (quantity) =>
  `${Number(quantity || 0).toFixed(2)} L`;

const formatFat = (fat) =>
  fat == null
    ? "-"
    : `${Number(fat).toFixed(2)}%`;

const panelStyle = {
  p: { xs: 1.5, sm: 2.5, md: 3 },
  borderRadius: { xs: "16px", md: "20px" },
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
  backgroundImage: "none",
  minWidth: 0,
  boxSizing: "border-box",
};

// Responsive Summary Card

function SummaryCard({ title, value, icon, color }) {
  return (
    <Paper
      elevation={0}
      sx={{
        ...panelStyle,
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
      <Box
        sx={{
          display: "flex",
          justifyContent: {
            xs: "flex-end",
            md: "flex-start",
          },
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

            "& .MuiSvgIcon-root": {
              fontSize: { xs: 20, md: 26 },
            },
          }}
        >
          {icon}
        </Box>
      </Box>

      <Typography
        color="text.secondary"
        sx={{
          mt: { xs: 1, md: 2 },
          fontSize: {
            xs: "0.75rem",
            md: "0.875rem",
          },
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
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>
    </Paper>
  );
}

// Shift Chip

function ShiftChip({ shift }) {
  return (
    <Chip
      label={shift || "-"}
      size="small"
      color={
        shift?.toUpperCase() === "MORNING"
          ? "warning"
          : "primary"
      }
      variant="outlined"
    />
  );
}

// Milk Type Chip

function MilkTypeChip({ milkType }) {
  return (
    <Chip
      label={milkType || "-"}
      size="small"
      color={
        milkType?.toUpperCase() === "COW"
          ? "success"
          : "secondary"
      }
      variant="outlined"
    />
  );
}

// Mobile Record Field

function RecordField({ label, value }) {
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

// Mobile Milk Collection Card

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
        alignItems="center"
        justifyContent="space-between"
        gap={1}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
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

        <ShiftChip shift={entry.shift} />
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
        <Box>
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            mb={0.5}
          >
            Milk Type
          </Typography>

          <MilkTypeChip
            milkType={entry.milkType}
          />
        </Box>

        <RecordField
          label="Quantity"
          value={formatMilk(entry.quantity)}
        />

        <RecordField
          label="Fat Percentage"
          value={formatFat(entry.fat)}
        />

        <RecordField
          label="Rate / L"
          value={formatCurrency(
            entry.ratePerLiter
          )}
        />
      </Box>

      <Box
        sx={{
          mt: 1.5,
          p: 1.5,
          borderRadius: "10px",
          bgcolor: "action.hover",
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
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
              fontSize: "1.2rem",
              overflowWrap: "anywhere",
            }}
          >
            {formatCurrency(entry.totalAmount)}
          </Typography>
        </Stack>
      </Box>
    </Paper>
  );
}

// Main Component

export default function FarmerMilkHistory() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const isDark = theme.palette.mode === "dark";

  const [milkHistory, setMilkHistory] =
    useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [shift, setShift] = useState("ALL");
  const [milkType, setMilkType] = useState("ALL");

  const [page, setPage] = useState(1);

  const pageSize = 10;

  // Load Milk Collection History

  const loadMilkHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/farmer-portal/milk-history"
      );

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid milk history");
      }

      setMilkHistory(response.data);
      setPage(1);
    } catch {
      setMilkHistory([]);

      setError(
        "Unable to load milk collection history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMilkHistory();
  }, []);

  const invalidDateRange = Boolean(
    fromDate && toDate && fromDate > toDate
  );

  // Filter Milk Records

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
          entry.milkType?.toUpperCase() ===
            milkType;

        return (
          matchesFrom &&
          matchesTo &&
          matchesShift &&
          matchesMilkType
        );
      });

  // Calculate Filtered Totals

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

  // Quantity-Weighted Average Fat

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

  // Mobile Pagination

  const pageCount = Math.max(
    1,
    Math.ceil(filteredHistory.length / pageSize)
  );

  const currentPage = Math.min(
    page,
    pageCount
  );

  const visibleRecords = filteredHistory.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Reset Pagination When Filters Change

  useEffect(() => {
    setPage(1);
  }, [fromDate, toDate, shift, milkType]);

  // Reset Filters

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setShift("ALL");
    setMilkType("ALL");
    setPage(1);
  };

  // Export Filtered Records to CSV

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
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "DairyFlow_Milk_History.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  // Desktop DataGrid Columns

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
        <ShiftChip shift={params.row.shift} />
      ),
    },
    {
      field: "milkType",
      headerName: "Milk Type",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <MilkTypeChip
          milkType={params.row.milkType}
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
        formatMilk(params.row.quantity),
    },
    {
      field: "fat",
      headerName: "Fat %",
      type: "number",
      flex: 1,
      minWidth: 90,
      renderCell: (params) =>
        formatFat(params.row.fat),
    },
    {
      field: "ratePerLiter",
      headerName: "Rate / L",
      type: "number",
      flex: 1,
      minWidth: 110,
      renderCell: (params) =>
        formatCurrency(
          params.row.ratePerLiter
        ),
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
          {formatCurrency(
            params.row.totalAmount
          )}
        </Typography>
      ),
    },
  ];

  const rows = filteredHistory.map(
    (entry, index) => ({
      ...entry,
      id: index + 1,
    })
  );

  const buttonStyle = {
    minHeight: 44,
    borderRadius: "10px",
    textTransform: "none",
    whiteSpace: "nowrap",
    fontSize: {
      xs: "0.8rem",
      md: "0.875rem",
    },
  };

  return (
    <FarmerLayout>
      <Stack
        spacing={{ xs: 1.75, md: 3 }}
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        {/* Page Header */}

        <Stack
          direction={{
            xs: "column",
            md: "row",
          }}
          justifyContent="space-between"
          alignItems={{
            xs: "stretch",
            md: "center",
          }}
          spacing={2}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              fontWeight={800}
              color="text.primary"
              sx={{
                fontSize: {
                  xs: "1.5rem",
                  md: "2.125rem",
                },
                lineHeight: 1.3,
              }}
            >
              Milk Collection History
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                mt: 0.75,
                fontSize: {
                  xs: "0.8rem",
                  md: "1rem",
                },
              }}
            >
              View and track your daily milk
              collection records.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, minmax(0, 1fr))",
              gap: 1,
              width: {
                xs: "100%",
                md: "auto",
              },
              flexShrink: 0,
            }}
          >
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadMilkHistory}
              disabled={loading}
              sx={buttonStyle}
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
              sx={buttonStyle}
            >
              Export CSV
            </Button>
          </Box>
        </Stack>

        {/* Loading and Error States */}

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
                title="Total Milk"
                value={formatMilk(totalQuantity)}
                icon={<WaterDropIcon />}
                color={
                  isDark ? "#60A5FA" : "#2563EB"
                }
              />

              <SummaryCard
                title="Total Earnings"
                value={formatCurrency(
                  totalEarnings
                )}
                icon={<CurrencyRupeeIcon />}
                color={
                  isDark ? "#4ADE80" : "#16A34A"
                }
              />

              <SummaryCard
                title="Average Fat"
                value={
                  averageFat == null
                    ? "-"
                    : `${averageFat.toFixed(2)}%`
                }
                icon={<ScienceIcon />}
                color={
                  isDark ? "#C084FC" : "#9333EA"
                }
              />

              <SummaryCard
                title="Total Entries"
                value={filteredHistory.length}
                icon={<ReceiptLongIcon />}
                color={
                  isDark ? "#FBBF24" : "#D97706"
                }
              />
            </Box>

            {/* Filter Section */}

            <Paper
              elevation={0}
              sx={panelStyle}
            >
              <Typography
                fontWeight={700}
                sx={{
                  mb: 2,
                  fontSize: {
                    xs: "1.05rem",
                    md: "1.25rem",
                  },
                }}
              >
                Filter Milk Records
              </Typography>

              <Box
                sx={{
                  display: "grid",

                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    lg: "repeat(4, minmax(0, 1fr))",
                  },

                  gap: {
                    xs: 1.25,
                    md: 2,
                  },

                  "& .MuiTextField-root": {
                    minWidth: 0,
                  },

                  "& .MuiInputBase-input": {
                    minWidth: 0,
                    fontSize: {
                      xs: "0.8rem",
                      md: "1rem",
                    },
                  },
                }}
              >
                {/* From Date */}

                <TextField
                  label="From Date"
                  type="date"
                  value={fromDate}
                  onChange={(event) =>
                    setFromDate(event.target.value)
                  }
                  size={
                    isMobile ? "small" : "medium"
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  fullWidth
                />

                {/* To Date */}

                <TextField
                  label="To Date"
                  type="date"
                  value={toDate}
                  onChange={(event) =>
                    setToDate(event.target.value)
                  }
                  size={
                    isMobile ? "small" : "medium"
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  error={invalidDateRange}
                  fullWidth
                />

                {/* Shift */}

                <TextField
                  select
                  label="Shift"
                  value={shift}
                  onChange={(event) =>
                    setShift(event.target.value)
                  }
                  size={
                    isMobile ? "small" : "medium"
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

                {/* Milk Type */}

                <TextField
                  select
                  label="Milk Type"
                  value={milkType}
                  onChange={(event) =>
                    setMilkType(event.target.value)
                  }
                  size={
                    isMobile ? "small" : "medium"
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
                <Alert
                  severity="warning"
                  sx={{ mt: 2 }}
                >
                  From Date cannot be after To Date.
                </Alert>
              )}

              <Button
                variant="outlined"
                startIcon={<FilterAltOffIcon />}
                onClick={resetFilters}
                sx={{
                  ...buttonStyle,
                  mt: 2,
                  width: {
                    xs: "100%",
                    sm: "auto",
                  },
                }}
              >
                Reset Filters
              </Button>
            </Paper>

            {/* Milk Collection Records */}

            <Paper
              elevation={0}
              sx={panelStyle}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
                mb={2}
              >
                <Typography
                  fontWeight={700}
                  sx={{
                    fontSize: {
                      xs: "1rem",
                      md: "1.25rem",
                    },
                  }}
                >
                  Milk Collection Records
                </Typography>

                <Chip
                  label={`${filteredHistory.length} Records`}
                  color="success"
                  variant="outlined"
                  size={
                    isMobile ? "small" : "medium"
                  }
                />
              </Stack>

              {filteredHistory.length === 0 ? (
                <Box
                  sx={{
                    py: 4,
                    textAlign: "center",
                  }}
                >
                  <WaterDropIcon
                    sx={{
                      fontSize: 40,
                      color: "text.disabled",
                      mb: 1,
                    }}
                  />

                  <Typography
                    fontWeight={600}
                    color="text.secondary"
                  >
                    No milk collection records found.
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    mt={0.5}
                  >
                    Try changing or resetting
                    your filters.
                  </Typography>
                </Box>
              ) : isMobile ? (
                <>
                  {/* Mobile Record Cards */}

                  <Stack spacing={1.25}>
                    {visibleRecords.map(
                      (entry, index) => (
                        <MobileMilkCard
                          key={
                            entry.id ??
                            (currentPage - 1) *
                              pageSize +
                              index
                          }
                          entry={entry}
                        />
                      )
                    )}
                  </Stack>

                  {/* Mobile Pagination */}

                  {pageCount > 1 && (
                    <Stack
                      spacing={1.5}
                      alignItems="center"
                      mt={2.5}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Showing{" "}
                        {(currentPage - 1) *
                          pageSize +
                          1}
                        {" - "}
                        {Math.min(
                          currentPage * pageSize,
                          filteredHistory.length
                        )}
                        {" of "}
                        {filteredHistory.length}
                        {" records"}
                      </Typography>

                      <Pagination
                        count={pageCount}
                        page={currentPage}
                        onChange={(_, value) =>
                          setPage(value)
                        }
                        color="primary"
                        size="small"
                        siblingCount={0}
                        boundaryCount={1}
                      />
                    </Stack>
                  )}
                </>
              ) : (
                // Desktop DataGrid

                <Box
                  sx={{
                    width: "100%",
                    minWidth: 0,
                    height: 530,
                    overflow: "hidden",
                  }}
                >
                  <DataGrid
                    rows={rows}
                    columns={columns}
                    pageSizeOptions={[
                      5, 10, 20, 50,
                    ]}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 10,
                          page: 0,
                        },
                      },
                    }}
                    disableRowSelectionOnClick
                    rowHeight={58}
                    sx={{
                      border: "none",
                      width: "100%",
                      minWidth: 0,

                      "& .MuiDataGrid-columnHeaders": {
                        bgcolor: "action.hover",
                      },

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
              )}
            </Paper>
          </>
        )}
      </Stack>
    </FarmerLayout>
  );
}
