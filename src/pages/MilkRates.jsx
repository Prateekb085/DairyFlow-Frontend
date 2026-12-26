
import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Paper,
  TextField,
  MenuItem,
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Snackbar,
  CircularProgress,
  InputAdornment,
  Pagination,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import OpacityIcon from "@mui/icons-material/Opacity";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const initialForm = () => ({
  milkType: "COW",
  fat: "",
  ratePerLiter: "",
  effectiveDate: getToday(),
});

const formatDate = (date) =>
  date ? date.split("-").reverse().join("-") : "—";

const formatCurrency = (amount) =>
  Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function MilkRates() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const [rates, setRates] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [mobilePage, setMobilePage] = useState(1);
  const [loadError, setLoadError] = useState("");

  const pageSize = 10;

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const notify = (message, severity = "success") => {
    setNotification({
      open: true,
      message,
      severity,
    });
  };

  // Fetch Milk Rates

  const fetchRates = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await api.get("/rates");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid milk rates response");
      }

      setRates(response.data);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to load milk rates";

      setLoadError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  // Form Input Changes

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add New Milk Rate

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const fat = Number(form.fat);
    const rate = Number(form.ratePerLiter);

    if (
      form.fat.trim() === "" ||
      !Number.isFinite(fat) ||
      fat < 0 ||
      fat > 100
    ) {
      notify("Enter a valid fat percentage", "error");
      return;
    }

    if (
      form.ratePerLiter.trim() === "" ||
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      notify("Rate must be greater than zero", "error");
      return;
    }

    if (!form.effectiveDate) {
      notify("Select an effective date", "error");
      return;
    }

    const payload = {
      milkType: form.milkType,
      fat: fat,
      ratePerLiter: rate,
      effectiveDate: form.effectiveDate,
    };

    setSaving(true);

    try {
      await api.post("/rates", payload);

      notify("Milk rate added successfully");

      setForm(initialForm());
      setMobilePage(1);

      await fetchRates();
    } catch (error) {
      notify(
        error.response?.data?.message ||
          "Failed to add milk rate",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // Search and Filter Rates

  const filteredRates = rates
    .filter((rate) => {
      const matchesType =
        filter === "ALL" || rate.milkType === filter;

      const query = search.trim().toLowerCase();

      const matchesSearch = [
        rate.milkType,
        rate.fat,
        rate.ratePerLiter,
        rate.effectiveDate,
        formatDate(rate.effectiveDate),
        formatCurrency(rate.ratePerLiter),
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      );

      return matchesType && matchesSearch;
    })
    .sort(
      (a, b) =>
        b.effectiveDate.localeCompare(a.effectiveDate) ||
        a.milkType.localeCompare(b.milkType) ||
        a.fat - b.fat
    );

  // Summary Counts

  const cowRates = rates.filter(
    (rate) => rate.milkType === "COW"
  ).length;

  const buffaloRates = rates.filter(
    (rate) => rate.milkType === "BUFFALO"
  ).length;

  const summaryCards = [
    {
      label: "Total Rates",
      value: rates.length,
      color: "#2563EB",
      icon: <CurrencyRupeeIcon />,
    },
    {
      label: "Cow Rates",
      value: cowRates,
      color: "#10B981",
      icon: <OpacityIcon />,
    },
    {
      label: "Buffalo Rates",
      value: buffaloRates,
      color: "#F59E0B",
      icon: <OpacityIcon />,
    },
  ];

  // Mobile Pagination

  const pageCount = Math.max(
    1,
    Math.ceil(filteredRates.length / pageSize)
  );

  const currentPage = Math.min(
    mobilePage,
    pageCount
  );

  const visibleRates = filteredRates.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setMobilePage(1);
  }, [search, filter]);

  const panelStyle = {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    p: { xs: 1.5, sm: 2, md: 3 },
    borderRadius: {
      xs: "16px",
      md: "20px",
    },
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    backgroundImage: "none",
  };

  const renderDateStatus = (rate) => {
    const upcoming = rate.effectiveDate > getToday();

    return (
      <Chip
        size="small"
        label={
          upcoming
            ? "Upcoming"
            : "Effective date reached"
        }
        color={upcoming ? "warning" : "success"}
        variant="outlined"
        sx={{
          maxWidth: "100%",
          fontSize: "0.72rem",
        }}
      />
    );
  };

  return (
    <DashboardLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        {/* Page Heading */}

        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontSize: {
              xs: "1.5rem",
              md: "2.125rem",
            },
            mb: 0.5,
          }}
        >
          Milk Rates
        </Typography>

        <Typography
          color="text.secondary"
          sx={{
            mb: { xs: 2, md: 3 },
            fontSize: {
              xs: "0.85rem",
              md: "1rem",
            },
          }}
        >
          Manage fat-based milk pricing and effective dates.
        </Typography>

        {/* Responsive Summary Cards */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",
            gap: {
              xs: 1,
              sm: 2,
              md: 3,
            },
            mb: { xs: 2, md: 3 },
          }}
        >
          {summaryCards.map((card) => (
            <Paper
              key={card.label}
              elevation={0}
              sx={{
                minWidth: 0,
                p: {
                  xs: 1,
                  sm: 2,
                  md: 3,
                },
                borderRadius: {
                  xs: "12px",
                  md: "20px",
                },
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.paper",
                backgroundImage: "none",
              }}
            >
              <Box
                sx={{
                  width: {
                    xs: 30,
                    md: 44,
                  },
                  height: {
                    xs: 30,
                    md: 44,
                  },
                  borderRadius: "50%",
                  bgcolor: card.color,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 1,

                  "& .MuiSvgIcon-root": {
                    fontSize: {
                      xs: 17,
                      md: 24,
                    },
                  },
                }}
              >
                {card.icon}
              </Box>

              <Typography
                color="text.secondary"
                sx={{
                  fontSize: {
                    xs: "0.7rem",
                    sm: "0.875rem",
                    md: "1rem",
                  },
                  fontWeight: 500,
                  overflowWrap: "anywhere",
                  minHeight: {
                    xs: 32,
                    sm: "auto",
                  },
                }}
              >
                {card.label}
              </Typography>

              <Typography
                fontWeight={700}
                sx={{
                  mt: 0.5,
                  fontSize: {
                    xs: "1.5rem",
                    md: "2.125rem",
                  },
                  lineHeight: 1.2,
                  overflowWrap: "anywhere",
                }}
              >
                {card.value}
              </Typography>
            </Paper>
          ))}
        </Box>

        {/* Add Milk Rate Form */}

        <Paper
          elevation={0}
          sx={{
            ...panelStyle,
            mb: { xs: 2, md: 3 },
          }}
        >
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              fontSize: {
                xs: "1.05rem",
                md: "1.25rem",
              },
              mb: 2,
            }}
          >
            Add New Milk Rate
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(4, minmax(0, 1fr))",
                },
                gap: {
                  xs: 1.5,
                  md: 2,
                },

                "& .MuiTextField-root": {
                  minWidth: 0,
                },
              }}
            >
              {/* Milk Type */}

              <TextField
                select
                fullWidth
                size={isMobile ? "small" : "medium"}
                label="Milk Type"
                name="milkType"
                value={form.milkType}
                onChange={handleChange}
                disabled={saving}
              >
                <MenuItem value="COW">Cow</MenuItem>

                <MenuItem value="BUFFALO">
                  Buffalo
                </MenuItem>
              </TextField>

              {/* Fat Percentage */}

              <TextField
                fullWidth
                required
                size={isMobile ? "small" : "medium"}
                label="Fat (%)"
                name="fat"
                type="number"
                value={form.fat}
                onChange={handleChange}
                disabled={saving}
                slotProps={{
                  htmlInput: {
                    min: 0,
                    max: 100,
                    step: "any",
                  },
                }}
              />

              {/* Rate Per Litre */}

              <TextField
                fullWidth
                required
                size={isMobile ? "small" : "medium"}
                label="Rate / Litre (₹)"
                name="ratePerLiter"
                type="number"
                value={form.ratePerLiter}
                onChange={handleChange}
                disabled={saving}
                slotProps={{
                  htmlInput: {
                    min: 0.01,
                    step: "any",
                  },
                }}
              />

              {/* Effective Date */}

              <TextField
                fullWidth
                required
                size={isMobile ? "small" : "medium"}
                label="Effective Date"
                name="effectiveDate"
                type="date"
                value={form.effectiveDate}
                onChange={handleChange}
                disabled={saving}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                sx={{
                  minWidth: 0,
                  gridColumn: {
                    xs: "1 / -1",
                    sm: "auto",
                  },
                }}
              />
            </Box>

            {/* Pricing Information */}

            <Alert
              severity="info"
              sx={{
                mt: 2,
                borderRadius: "10px",
                fontSize: {
                  xs: "0.75rem",
                  md: "0.875rem",
                },
                alignItems: "flex-start",
              }}
            >
              Rates are date-based. Existing milk
              collection amounts are not automatically
              changed when a new rate is added.
            </Alert>

            {/* Save Button */}

            <Button
              type="submit"
              variant="contained"
              startIcon={
                saving ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <AddIcon />
                )
              }
              disabled={saving}
              sx={{
                mt: 2,
                px: 3,
                minHeight: 44,
                borderRadius: "12px",
                width: {
                  xs: "100%",
                  sm: "auto",
                },
              }}
            >
              {saving ? "Saving..." : "Add Milk Rate"}
            </Button>
          </Box>
        </Paper>

        {/* Milk Rate History */}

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
              variant="h6"
              fontWeight={700}
              sx={{
                fontSize: {
                  xs: "1.05rem",
                  md: "1.25rem",
                },
              }}
            >
              Milk Rate History
            </Typography>

            <Chip
              label={`${filteredRates.length} Rates`}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Stack>

          {/* Search and Filters */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "minmax(0, 1fr) 160px auto",
              },
              gap: 1.5,
              mb: 2.5,
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search milk rates..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
                htmlInput: {
                  "aria-label": "Search milk rates",
                },
              }}
              sx={{
                minWidth: 0,
                gridColumn: {
                  xs: "1 / -1",
                  sm: "auto",
                },
              }}
            />

            <TextField
              select
              fullWidth
              size="small"
              label="Milk Type"
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              sx={{ minWidth: 0 }}
            >
              <MenuItem value="ALL">
                All Types
              </MenuItem>

              <MenuItem value="COW">Cow</MenuItem>

              <MenuItem value="BUFFALO">
                Buffalo
              </MenuItem>
            </TextField>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchRates}
              disabled={loading}
              sx={{
                minHeight: 40,
                borderRadius: "10px",
              }}
            >
              Refresh
            </Button>
          </Box>

          {/* Loading and Empty States */}

          {loading ? (
            <Box
              sx={{
                textAlign: "center",
                py: 5,
              }}
            >
              <CircularProgress size={30} />
            </Box>
          ) : loadError ? (
            <Alert severity="error">
              {loadError}
            </Alert>
          ) : filteredRates.length === 0 ? (
            <Alert severity="info">
              No milk rates found.
            </Alert>
          ) : isMobile ? (
            /* Mobile Rate Cards */

            <Stack spacing={1.5}>
              {visibleRates.map((rate) => (
                <Box
                  key={rate.id}
                  sx={{
                    p: 1.5,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.default",
                    minWidth: 0,
                  }}
                >
                  {/* Milk Type and Price */}

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    gap={1}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Chip
                        label={rate.milkType}
                        size="small"
                        color={
                          rate.milkType === "COW"
                            ? "primary"
                            : "secondary"
                        }
                        variant="outlined"
                      />

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: "block",
                          mt: 0.75,
                        }}
                      >
                        Rate per Litre
                      </Typography>

                      <Typography
                        fontWeight={700}
                        color="success.main"
                        sx={{
                          fontSize: "1.5rem",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {formatCurrency(
                          rate.ratePerLiter
                        )}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        textAlign: "right",
                        flexShrink: 0,
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Fat Percentage
                      </Typography>

                      <Typography
                        fontWeight={700}
                        sx={{
                          fontSize: "1.2rem",
                        }}
                      >
                        {Number(rate.fat).toFixed(2)}%
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Effective Date */}

                  <Box
                    sx={{
                      mt: 1.5,
                      pt: 1.5,
                      borderTop: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Effective Date
                    </Typography>

                    <Typography
                      fontWeight={600}
                      sx={{
                        fontSize: "0.9rem",
                        mb: 1,
                      }}
                    >
                      {formatDate(rate.effectiveDate)}
                    </Typography>

                    {renderDateStatus(rate)}
                  </Box>
                </Box>
              ))}

              {/* Mobile Pagination */}

              {pageCount > 1 && (
                <Pagination
                  count={pageCount}
                  page={currentPage}
                  onChange={(_, page) =>
                    setMobilePage(page)
                  }
                  color="primary"
                  size="small"
                  siblingCount={0}
                  sx={{
                    alignSelf: "center",
                    py: 1.5,
                  }}
                />
              )}
            </Stack>
          ) : (
            /* Desktop Rate Table */

            <TableContainer
              sx={{
                width: "100%",
                maxWidth: "100%",
                overflowX: "auto",
                borderRadius: "12px",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Table
                size="small"
                sx={{ minWidth: 600 }}
              >
                <TableHead>
                  <TableRow
                    sx={{
                      bgcolor: "action.hover",
                    }}
                  >
                    <TableCell>
                      <b>Milk Type</b>
                    </TableCell>

                    <TableCell>
                      <b>Fat (%)</b>
                    </TableCell>

                    <TableCell>
                      <b>Rate / Litre</b>
                    </TableCell>

                    <TableCell>
                      <b>Effective Date</b>
                    </TableCell>

                    <TableCell>
                      <b>Date Status</b>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredRates.map((rate) => (
                    <TableRow
                      key={rate.id}
                      hover
                    >
                      <TableCell>
                        <Chip
                          label={rate.milkType}
                          color={
                            rate.milkType === "COW"
                              ? "primary"
                              : "secondary"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>

                      <TableCell>
                        {Number(rate.fat).toFixed(2)}%
                      </TableCell>

                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: "success.main",
                        }}
                      >
                        {formatCurrency(
                          rate.ratePerLiter
                        )}
                      </TableCell>

                      <TableCell>
                        {formatDate(
                          rate.effectiveDate
                        )}
                      </TableCell>

                      <TableCell>
                        {renderDateStatus(rate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

        {/* Snackbar Notifications */}

        <Snackbar
          open={notification.open}
          autoHideDuration={4000}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: isMobile
              ? "center"
              : "right",
          }}
          onClose={() =>
            setNotification((previous) => ({
              ...previous,
              open: false,
            }))
          }
        >
          <Alert
            severity={notification.severity}
            variant="filled"
            onClose={() =>
              setNotification((previous) => ({
                ...previous,
                open: false,
              }))
            }
            sx={{ width: "100%" }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </Box>
    </DashboardLayout>
  );
}
