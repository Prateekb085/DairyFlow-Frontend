
import { useEffect, useState, useRef } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  MenuItem,
  Stack,
  Chip,
  Pagination,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import SearchIcon from "@mui/icons-material/Search";
import LocalDrinkIcon from "@mui/icons-material/LocalDrink";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AgricultureIcon from "@mui/icons-material/Agriculture";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

// Utility Functions

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const litres = (value) =>
  `${Number(value || 0).toFixed(2)} L`;

const percentage = (value) =>
  `${Number(value || 0).toFixed(2)}%`;

const formatDate = (value) =>
  value
    ? String(value).split("-").reverse().join("-")
    : "—";

const sum = (rows, field) =>
  rows.reduce(
    (total, row) => total + Number(row[field] || 0),
    0
  );

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const panelStyle = {
  minWidth: 0,
  width: "100%",
  borderRadius: { xs: "16px", md: "20px" },
  bgcolor: "background.paper",
  backgroundImage: "none",
  borderColor: "divider",
};

const contentStyle = {
  minWidth: 0,
  p: { xs: 1.5, md: 3 },

  "&:last-child": {
    pb: { xs: 1.5, md: 3 },
  },
};

// Report Columns

const column = (field, headerName, minWidth, formatter) => ({
  field,
  headerName,
  minWidth,
  flex: 1,
  ...(formatter ? { valueFormatter: formatter } : {}),
});

const dailyColumns = [
  column("farmerName", "Farmer Name", 160),
  column("milkType", "Milk Type", 110),
  column("quantity", "Quantity (L)", 120, litres),
  column("fatPercentage", "Fat %", 90, percentage),
  column("ratePerLiter", "Rate/L", 110, money),
  column("totalAmount", "Total Amount", 140, money),
];

const monthlyColumns = [
  column("farmerName", "Farmer Name", 160),
  column("milkType", "Milk Type", 120),
  column("totalQuantity", "Total Quantity", 150, litres),
  column("totalAmount", "Total Amount", 140, money),
];

const farmerColumns = [
  column("collectionDate", "Date", 130, formatDate),
  column("shift", "Shift", 110),
  column("milkType", "Milk Type", 110),
  column("quantity", "Quantity (L)", 120, litres),
  column("fat", "Fat %", 90, percentage),
  column("ratePerLiter", "Rate/L", 110, money),
  column("totalAmount", "Total Amount", 140, money),
];

const paymentColumns = [
  column("fromDate", "From Date", 130, formatDate),
  column("toDate", "To Date", 130, formatDate),
  column("totalAmount", "Amount", 140, money),
  {
    ...column("paymentStatus", "Status", 150),
    renderCell: ({ value }) => (
      <PaymentStatus status={value} />
    ),
  },
];

// Payment Status Chip

function PaymentStatus({ status }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      label={
        status === "TEST_SUCCESS"
          ? "PAID (TEST)"
          : status || "UNKNOWN"
      }
      color={
        status === "PAID" ||
        status === "TEST_SUCCESS"
          ? "success"
          : status === "PENDING"
            ? "warning"
            : status?.includes("FAILED")
              ? "error"
              : "default"
      }
      sx={{ fontWeight: 600 }}
    />
  );
}

// Responsive Page Heading

function ReportHeading({ title, description }) {
  return (
    <Box sx={{ mb: { xs: 2, md: 3 } }}>
      <Typography
        variant="h4"
        fontWeight={700}
        color="text.primary"
        sx={{
          fontSize: {
            xs: "1.5rem",
            md: "2.125rem",
          },
        }}
      >
        {title}
      </Typography>

      <Typography
        color="text.secondary"
        sx={{
          mt: 0.5,
          fontSize: {
            xs: "0.85rem",
            md: "1rem",
          },
        }}
      >
        {description}
      </Typography>
    </Box>
  );
}

// Responsive Summary Card

function SummaryCard({ title, value, icon, color }) {
  return (
    <Card
      variant="outlined"
      sx={{
        ...panelStyle,
        height: "100%",
      }}
    >
      <CardContent sx={contentStyle}>
        <Stack
          direction={{
            xs: "column-reverse",
            md: "row",
          }}
          alignItems={{
            xs: "flex-start",
            md: "center",
          }}
          justifyContent="space-between"
          spacing={1.5}
        >
          <Box sx={{ minWidth: 0, width: "100%" }}>
            <Typography
              color="text.secondary"
              sx={{
                fontSize: {
                  xs: "0.75rem",
                  md: "0.875rem",
                },
              }}
            >
              {title}
            </Typography>

            <Typography
              fontWeight={700}
              sx={{
                mt: 0.5,
                color: `${color}.main`,
                fontSize: {
                  xs: "1.2rem",
                  sm: "1.4rem",
                  md: "1.6rem",
                },
                overflowWrap: "anywhere",
              }}
            >
              {value}
            </Typography>
          </Box>

          <Box
            sx={{
              width: { xs: 34, md: 46 },
              height: { xs: 34, md: 46 },
              flexShrink: 0,
              borderRadius: "12px",
              bgcolor: `${color}.main`,
              color: `${color}.contrastText`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              "& .MuiSvgIcon-root": {
                fontSize: { xs: 19, md: 26 },
              },
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

// Summary Cards Grid

function SummaryGrid({ items }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          lg: `repeat(${items.length}, minmax(0, 1fr))`,
        },
        gap: { xs: 1, md: 2 },
        mb: { xs: 2, md: 3 },
      }}
    >
      {items.map((item) => (
        <SummaryCard key={item.title} {...item} />
      ))}
    </Box>
  );
}

// Milk Summary Calculation

function MilkSummary({ rows, quantityField }) {
  const cowRows = rows.filter(
    (row) => row.milkType?.toLowerCase() === "cow"
  );

  const buffaloRows = rows.filter(
    (row) => row.milkType?.toLowerCase() === "buffalo"
  );

  return (
    <SummaryGrid
      items={[
        {
          title: "Total Milk",
          value: litres(sum(rows, quantityField)),
          icon: <LocalDrinkIcon />,
          color: "primary",
        },
        {
          title: "Cow Milk",
          value: litres(sum(cowRows, quantityField)),
          icon: <AgricultureIcon />,
          color: "success",
        },
        {
          title: "Buffalo Milk",
          value: litres(sum(buffaloRows, quantityField)),
          icon: <AgricultureIcon />,
          color: "secondary",
        },
        {
          title: "Total Amount",
          value: money(sum(rows, "totalAmount")),
          icon: <CurrencyRupeeIcon />,
          color: "warning",
        },
      ]}
    />
  );
}

// Generate Report Button

function GenerateButton({
  loading,
  onClick,
  label = "Generate Report",
  disabled = false,
}) {
  return (
    <Button
      variant="contained"
      startIcon={
        loading ? (
          <CircularProgress
            size={18}
            color="inherit"
          />
        ) : (
          <SearchIcon />
        )
      }
      onClick={onClick}
      disabled={loading || disabled}
      sx={{
        minHeight: { xs: 44, md: 56 },
        px: 3,
        borderRadius: "10px",
        textTransform: "none",
        width: { xs: "100%", sm: "auto" },
        whiteSpace: "nowrap",
      }}
    >
      {loading ? "Loading..." : label}
    </Button>
  );
}

// Filter Panel

function FilterPanel({ children }) {
  return (
    <Card
      variant="outlined"
      sx={{
        ...panelStyle,
        mb: { xs: 2, md: 3 },
      }}
    >
      <CardContent sx={contentStyle}>
        <Box
          sx={{
            display: "flex",
            flexDirection: {
              xs: "column",
              sm: "row",
            },
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            flexWrap: "wrap",
            gap: 1.5,

            "& .MuiTextField-root": {
              minWidth: 0,
            },
          }}
        >
          {children}
        </Box>
      </CardContent>
    </Card>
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
        fontWeight={600}
        sx={{ overflowWrap: "anywhere" }}
      >
        {value ?? "—"}
      </Typography>
    </Box>
  );
}

// Mobile Report Record

function MobileRecord({ row, type }) {
  const payment = type === "payment";
  const farmer = type === "farmer";
  const monthly = type === "monthly";

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: "14px",
        minWidth: 0,
        bgcolor: "background.default",
        backgroundImage: "none",
      }}
    >
      <CardContent
        sx={{
          p: 1.5,
          "&:last-child": { pb: 1.5 },
        }}
      >
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          gap={1}
          mb={1.5}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              fontWeight={700}
              sx={{ overflowWrap: "anywhere" }}
            >
              {payment
                ? "Payment Record"
                : farmer
                  ? formatDate(row.collectionDate)
                  : row.farmerName || "Unknown Farmer"}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {payment
                ? "Payment history"
                : farmer
                  ? row.shift || "Milk collection"
                  : "Milk collection"}
            </Typography>
          </Box>

          {payment ? (
            <PaymentStatus
              status={row.paymentStatus}
            />
          ) : (
            <Chip
              size="small"
              variant="outlined"
              label={row.milkType || "—"}
              color={
                row.milkType?.toUpperCase() === "COW"
                  ? "success"
                  : "primary"
              }
            />
          )}
        </Stack>

        <Divider sx={{ mb: 1.5 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(2, minmax(0, 1fr))",
            gap: 1.5,
          }}
        >
          {payment ? (
            <>
              <RecordField
                label="From Date"
                value={formatDate(row.fromDate)}
              />

              <RecordField
                label="To Date"
                value={formatDate(row.toDate)}
              />
            </>
          ) : (
            <>
              <RecordField
                label="Milk Quantity"
                value={litres(
                  monthly
                    ? row.totalQuantity
                    : row.quantity
                )}
              />

              {!monthly && (
                <>
                  <RecordField
                    label="Fat Percentage"
                    value={percentage(
                      farmer
                        ? row.fat
                        : row.fatPercentage
                    )}
                  />

                  <RecordField
                    label="Rate per Litre"
                    value={money(row.ratePerLiter)}
                  />
                </>
              )}

              {farmer && (
                <RecordField
                  label="Shift"
                  value={row.shift}
                />
              )}
            </>
          )}
        </Box>

        <Box
          sx={{
            mt: 1.5,
            p: 1.5,
            bgcolor: "action.hover",
            borderRadius: "10px",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
          >
            {payment
              ? "Payment Amount"
              : "Total Amount"}
          </Typography>

          <Typography
            fontWeight={700}
            color={
              payment &&
              row.paymentStatus !== "PAID" &&
              row.paymentStatus !== "TEST_SUCCESS"
                ? "text.primary"
                : "success.main"
            }
            sx={{
              fontSize: "1.4rem",
              overflowWrap: "anywhere",
            }}
          >
            {money(row.totalAmount)}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

// Responsive Report Results

function ReportResults({
  title,
  rows,
  columns,
  type,
  emptyMessage,
}) {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const [page, setPage] = useState(1);

  const pageSize = 10;

  const pageCount = Math.max(
    1,
    Math.ceil(rows.length / pageSize)
  );

  const currentPage = Math.min(page, pageCount);

  useEffect(() => {
    setPage(1);
  }, [rows]);

  const visibleRows = rows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <Card variant="outlined" sx={panelStyle}>
      <CardContent sx={contentStyle}>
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
                xs: "1.05rem",
                md: "1.25rem",
              },
            }}
          >
            {title}
          </Typography>

          <Chip
            size="small"
            variant="outlined"
            color="primary"
            label={`${rows.length} Records`}
          />
        </Stack>

        {rows.length === 0 ? (
          <Alert severity="info">
            {emptyMessage}
          </Alert>
        ) : isMobile ? (
          <Stack spacing={1.5}>
            {visibleRows.map((row, index) => (
              <MobileRecord
                key={
                  row.id ??
                  (currentPage - 1) * pageSize + index
                }
                row={row}
                type={type}
              />
            ))}

            {pageCount > 1 && (
              <Pagination
                count={pageCount}
                page={currentPage}
                onChange={(_, value) =>
                  setPage(value)
                }
                size="small"
                color="primary"
                siblingCount={0}
                sx={{
                  alignSelf: "center",
                  py: 1,
                }}
              />
            )}
          </Stack>
        ) : (
          <Box
            sx={{
              width: "100%",
              minWidth: 0,
              overflow: "hidden",
            }}
          >
            <DataGrid
              rows={rows.map((row, index) => ({
                ...row,
                id: index + 1,
              }))}
              columns={columns}
              autoHeight
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                    page: 0,
                  },
                },
              }}
              disableRowSelectionOnClick
              sx={{
                width: "100%",
                minWidth: 0,
                borderRadius: "12px",
                borderColor: "divider",

                "& .MuiDataGrid-columnHeaders": {
                  bgcolor: "action.hover",
                },

                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 700,
                },
              }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

// Reusable Report State

const emptyReport = () => ({
  rows: [],
  loading: false,
  searched: false,
  error: "",
});

function useReport() {
  const [state, setState] = useState(emptyReport);
  const requestId = useRef(0);

  const reset = () => {
    requestId.current += 1;
    setState(emptyReport());
  };

  const fail = (error) => {
    requestId.current += 1;

    setState({
      ...emptyReport(),
      error,
    });
  };

  const generate = async (
    endpoint,
    params,
    fallback
  ) => {
    const id = ++requestId.current;

    setState({
      ...emptyReport(),
      loading: true,
    });

    try {
      const response = await api.get(endpoint, {
        params,
      });

      if (id !== requestId.current) return;

      setState({
        rows: Array.isArray(response.data)
          ? response.data
          : [],
        loading: false,
        searched: true,
        error: "",
      });
    } catch (error) {
      if (id !== requestId.current) return;

      setState({
        ...emptyReport(),
        error:
          error.response?.data?.message ||
          fallback,
      });
    }
  };

  useEffect(() => {
    return () => {
      requestId.current += 1;
    };
  }, []);

  return {
    ...state,
    reset,
    fail,
    generate,
  };
}

// Report Error and Loading State

function ReportFeedback({ report }) {
  return (
    <>
      {report.error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
        >
          {report.error}
        </Alert>
      )}

      {report.loading && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.5,
            py: 4,
          }}
        >
          <CircularProgress size={26} />

          <Typography color="text.secondary">
            Loading report...
          </Typography>
        </Box>
      )}
    </>
  );
}

// Main Reports Component

export default function Reports() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const [activeTab, setActiveTab] = useState(0);

  const [date, setDate] = useState("");

  const [month, setMonth] = useState(
    String(new Date().getMonth() + 1)
  );

  const [year, setYear] = useState(
    String(new Date().getFullYear())
  );

  const [farmers, setFarmers] = useState([]);

  const [selectedFarmer, setSelectedFarmer] =
    useState("");

  const [farmersLoading, setFarmersLoading] =
    useState(true);

  const [farmersError, setFarmersError] =
    useState("");

  const dailyReport = useReport();
  const monthlyReport = useReport();
  const farmerReport = useReport();
  const paymentReport = useReport();

  // Load Farmers

  useEffect(() => {
    let active = true;

    const loadFarmers = async () => {
      try {
        const response = await api.get("/farmers");

        if (active) {
          setFarmers(
            Array.isArray(response.data)
              ? response.data
              : []
          );
        }
      } catch (error) {
        if (active) {
          setFarmersError(
            error.response?.data?.message ||
              "Unable to load farmers."
          );
        }
      } finally {
        if (active) {
          setFarmersLoading(false);
        }
      }
    };

    loadFarmers();

    return () => {
      active = false;
    };
  }, []);

  // Generate Daily Report

  const generateDailyReport = () => {
    if (!date) {
      dailyReport.fail("Please select a date.");
      return;
    }

    dailyReport.generate(
      "/reports/daily",
      { date },
      "Unable to load the daily report."
    );
  };

  // Generate Monthly Report

  const generateMonthlyReport = () => {
    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12
    ) {
      monthlyReport.fail(
        "Please select a valid month."
      );

      return;
    }

    if (
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100
    ) {
      monthlyReport.fail(
        "Please enter a valid year."
      );

      return;
    }

    monthlyReport.generate(
      "/reports/monthly",
      {
        month: selectedMonth,
        year: selectedYear,
      },
      "Unable to load the monthly report."
    );
  };

  // Generate Farmer Report

  const generateFarmerReport = () => {
    if (!selectedFarmer) {
      farmerReport.fail(
        "Please select a farmer."
      );

      return;
    }

    farmerReport.generate(
      `/reports/farmer/${selectedFarmer}`,
      {},
      "Unable to load the farmer report."
    );
  };

  // Generate Payment History

  const generatePaymentHistory = () => {
    if (!selectedFarmer) {
      paymentReport.fail(
        "Please select a farmer."
      );

      return;
    }

    paymentReport.generate(
      `/payments/history/${selectedFarmer}`,
      {},
      "Unable to load payment history."
    );
  };

  // Farmer Selection

  const handleFarmerChange = (event) => {
    setSelectedFarmer(event.target.value);

    farmerReport.reset();
    paymentReport.reset();
  };

  const farmerSelector = (
    <TextField
      select
      label="Select Farmer"
      value={selectedFarmer}
      onChange={handleFarmerChange}
      disabled={farmersLoading}
      size={isMobile ? "small" : "medium"}
      sx={{
        width: {
          xs: "100%",
          sm: 280,
        },
      }}
    >
      <MenuItem value="">
        Select farmer
      </MenuItem>

      {farmers.map((farmer) => (
        <MenuItem
          key={farmer.id}
          value={farmer.id}
          sx={{ whiteSpace: "normal" }}
        >
          {farmer.farmerName} ({farmer.farmerCode})
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <DashboardLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          color: "text.primary",
          pb: 3,
        }}
      >
        {/* Responsive Report Navigation */}

        <Box
          sx={{
            width: "100%",
            minWidth: 0,
            mb: { xs: 2, md: 3 },
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(_, value) =>
              setActiveTab(value)
            }
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              minHeight: 44,

              "& .MuiTab-root": {
                minHeight: 44,
                minWidth: "auto",
                px: { xs: 1.5, md: 3 },
                fontSize: {
                  xs: "0.78rem",
                  md: "0.875rem",
                },
                textTransform: "none",
                fontWeight: 600,
                whiteSpace: "nowrap",
              },

              "& .MuiTabs-scrollButtons": {
                width: { xs: 24, md: 40 },
              },
            }}
          >
            <Tab label="Daily Report" />
            <Tab label="Monthly Report" />
            <Tab label="Farmer-wise Report" />
            <Tab label="Payment History" />
          </Tabs>
        </Box>

        {/* Daily Report */}

        {activeTab === 0 && (
          <>
            <ReportHeading
              title="Daily Milk Report"
              description="View milk collection and amounts for a selected date."
            />

            <FilterPanel>
              <TextField
                type="date"
                label="Select Date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  dailyReport.reset();
                }}
                size={isMobile ? "small" : "medium"}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                sx={{
                  width: {
                    xs: "100%",
                    sm: 240,
                  },
                }}
              />

              <GenerateButton
                loading={dailyReport.loading}
                onClick={generateDailyReport}
              />
            </FilterPanel>

            <ReportFeedback report={dailyReport} />

            {dailyReport.searched &&
              !dailyReport.error && (
                <>
                  <MilkSummary
                    rows={dailyReport.rows}
                    quantityField="quantity"
                  />

                  <ReportResults
                    title="Daily Collection Details"
                    rows={dailyReport.rows}
                    columns={dailyColumns}
                    type="daily"
                    emptyMessage={`No milk collection records found for ${formatDate(date)}.`}
                  />
                </>
              )}
          </>
        )}

        {/* Monthly Report */}

        {activeTab === 1 && (
          <>
            <ReportHeading
              title="Monthly Milk Report"
              description="View monthly milk collection and farmer-wise amounts."
            />

            <FilterPanel>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(2, minmax(0, 1fr))",
                  gap: 1.5,
                  width: {
                    xs: "100%",
                    sm: 340,
                  },
                }}
              >
                <TextField
                  select
                  fullWidth
                  label="Month"
                  value={month}
                  size={isMobile ? "small" : "medium"}
                  onChange={(event) => {
                    setMonth(event.target.value);
                    monthlyReport.reset();
                  }}
                >
                  {months.map((name, index) => (
                    <MenuItem
                      key={name}
                      value={String(index + 1)}
                    >
                      {name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  label="Year"
                  type="number"
                  value={year}
                  size={isMobile ? "small" : "medium"}
                  onChange={(event) => {
                    setYear(event.target.value);
                    monthlyReport.reset();
                  }}
                  slotProps={{
                    htmlInput: {
                      min: 2000,
                      max: 2100,
                    },
                  }}
                />
              </Box>

              <GenerateButton
                loading={monthlyReport.loading}
                onClick={generateMonthlyReport}
              />
            </FilterPanel>

            <ReportFeedback report={monthlyReport} />

            {monthlyReport.searched &&
              !monthlyReport.error && (
                <>
                  <MilkSummary
                    rows={monthlyReport.rows}
                    quantityField="totalQuantity"
                  />

                  <ReportResults
                    title="Monthly Collection Details"
                    rows={monthlyReport.rows}
                    columns={monthlyColumns}
                    type="monthly"
                    emptyMessage={`No records found for ${months[Number(month) - 1]} ${year}.`}
                  />
                </>
              )}
          </>
        )}

        {/* Farmer-wise Report */}

        {activeTab === 2 && (
          <>
            <ReportHeading
              title="Farmer-wise Report"
              description="View milk collection details for an individual farmer."
            />

            <FilterPanel>
              {farmerSelector}

              <GenerateButton
                loading={farmerReport.loading}
                disabled={farmersLoading}
                onClick={generateFarmerReport}
              />
            </FilterPanel>

            {farmersError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {farmersError}
              </Alert>
            )}

            <ReportFeedback report={farmerReport} />

            {farmerReport.searched &&
              !farmerReport.error && (
                <>
                  <MilkSummary
                    rows={farmerReport.rows}
                    quantityField="quantity"
                  />

                  <ReportResults
                    title="Farmer Collection Details"
                    rows={farmerReport.rows}
                    columns={farmerColumns}
                    type="farmer"
                    emptyMessage="No collection records found for this farmer."
                  />
                </>
              )}
          </>
        )}

        {/* Payment History */}

        {activeTab === 3 && (
          <>
            <ReportHeading
              title="Payment History"
              description="View payment periods, amounts and payment status for a selected farmer."
            />

            <FilterPanel>
              {farmerSelector}

              <GenerateButton
                loading={paymentReport.loading}
                disabled={farmersLoading}
                onClick={generatePaymentHistory}
                label="View Payment History"
              />
            </FilterPanel>

            {farmersError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {farmersError}
              </Alert>
            )}

            <ReportFeedback report={paymentReport} />

            {paymentReport.searched &&
              !paymentReport.error && (
                <>
                  <SummaryGrid
                    items={[
                      {
                        title: "Total Payment Records",
                        value: paymentReport.rows.length,
                        icon: <ReceiptLongIcon />,
                        color: "primary",
                      },
                      {
                        title: "Total Recorded Amount",
                        value: money(
                          sum(
                            paymentReport.rows,
                            "totalAmount"
                          )
                        ),
                        icon: <CurrencyRupeeIcon />,
                        color: "success",
                      },
                    ]}
                  />

                  <Alert
                    severity="info"
                    sx={{
                      mb: 2,
                      borderRadius: "12px",
                      fontSize: {
                        xs: "0.75rem",
                        md: "0.875rem",
                      },
                    }}
                  >
                    Recorded amounts may include pending
                    and test payments. Test payments do
                    not represent real money transfers.
                  </Alert>

                  <ReportResults
                    title="Payment Records"
                    rows={paymentReport.rows}
                    columns={paymentColumns}
                    type="payment"
                    emptyMessage="No payment records found for this farmer."
                  />
                </>
              )}
          </>
        )}
      </Box>
    </DashboardLayout>
  );
}
