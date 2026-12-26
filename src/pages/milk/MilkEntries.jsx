
import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Paper,
  Card,
  CardContent,
  Chip,
  Pagination,
  useMediaQuery,
  useTheme,
  Typography,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Stack,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import dayjs from "dayjs";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";

const emptyEntry = {
  farmerId: "",
  collectionDate: "",
  shift: "MORNING",
  milkType: "COW",
  quantity: "",
  fat: "",
  ratePerLiter: "",
  totalAmount: "",
};

export default function MilkEntries() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const [mobilePage, setMobilePage] = useState(1);
  const pageSize = 10;

  const [milkEntries, setMilkEntries] = useState([]);
  const [farmers, setFarmers] = useState([]);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [originalEntry, setOriginalEntry] = useState(null);
  const [rateResult, setRateResult] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [filterMilkType, setFilterMilkType] = useState("");
  const [filterShift, setFilterShift] = useState("");

  const [milkEntry, setMilkEntry] = useState({
    ...emptyEntry,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // Load Milk Entries

  const loadMilkEntries = () => {
    api
      .get("/milk")
      .then((response) => {
        setMilkEntries(response.data);
      })
      .catch((error) => {
        console.error(error);
        showSnackbar("Failed to load milk entries", "error");
      });
  };

  // Load Farmers

  const loadFarmers = () => {
    api
      .get("/farmers")
      .then((response) => {
        setFarmers(response.data);
      })
      .catch((error) => {
        console.error("Farmer Error:", error);
        showSnackbar("Failed to load farmers", "error");
      });
  };

  useEffect(() => {
    loadMilkEntries();
    loadFarmers();
  }, []);

  // Date Based Rate Calculation

  const pricingKey = JSON.stringify([
    milkEntry.collectionDate,
    milkEntry.milkType.toUpperCase(),
    milkEntry.fat === ""
      ? null
      : Number(milkEntry.fat),
  ]);

  const originalKey =
    originalEntry &&
    JSON.stringify([
      originalEntry.collectionDate,
      originalEntry.milkType.toUpperCase(),
      Number(originalEntry.fat),
    ]);

  const preserveRate =
    editingId !== null &&
    pricingKey === originalKey;

  const validPricing =
    Boolean(milkEntry.collectionDate) &&
    dayjs(milkEntry.collectionDate).isValid() &&
    milkEntry.fat !== "" &&
    Number.isFinite(Number(milkEntry.fat)) &&
    Number(milkEntry.fat) >= 0 &&
    Number(milkEntry.fat) <= 100;

  const displayedRate = preserveRate
    ? Number(originalEntry.ratePerLiter)
    : validPricing && rateResult?.key === pricingKey
      ? rateResult.rate
      : "";

  const displayedTotal =
    displayedRate === ""
      ? ""
      : (
          Number(milkEntry.quantity || 0) *
          displayedRate
        ).toFixed(2);

  // Fetch Applicable Milk Rate

  useEffect(() => {
    setRateResult(null);

    if (!open || !validPricing || preserveRate) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    const [collectionDate, milkType, fat] =
      JSON.parse(pricingKey);

    api
      .get("/rates/search", {
        params: {
          collectionDate,
          milkType,
          fat,
        },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!active) return;

        const rate = Number(data.ratePerLiter);

        if (!Number.isFinite(rate) || rate <= 0) {
          throw new Error("Invalid rate");
        }

        setRateResult({
          key: pricingKey,
          rate,
        });
      })
      .catch((error) => {
        if (!active) return;

        setRateResult(null);

        showSnackbar(
          error.response?.data?.message ||
            "Rate not found",
          "error"
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    open,
    pricingKey,
    validPricing,
    preserveRate,
  ]);

  // Add Milk Entry Dialog

  const handleOpen = () => {
    setEditingId(null);
    setOriginalEntry(null);
    setRateResult(null);

    setMilkEntry({
      ...emptyEntry,
    });

    setOpen(true);
  };

  // Close Dialog

  const handleClose = () => {
    setOpen(false);
    setEditingId(null);
    setOriginalEntry(null);
    setRateResult(null);

    setMilkEntry({
      ...emptyEntry,
    });
  };

  // Edit Milk Entry

  const handleEdit = (row) => {
    setEditingId(row.id);
    setOriginalEntry(row);
    setRateResult(null);

    setMilkEntry({
      farmerId: row.farmer?.id || "",
      collectionDate: row.collectionDate || "",
      shift: (row.shift || "MORNING").toUpperCase(),
      milkType: (row.milkType || "COW").toUpperCase(),
      quantity: row.quantity ?? "",
      fat: row.fat ?? "",
      ratePerLiter: row.ratePerLiter ?? "",
      totalAmount: row.totalAmount ?? "",
    });

    setOpen(true);
  };

  // Delete Milk Entry

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this milk entry?"
    );

    if (!confirmDelete) return;

    api
      .delete(`/milk/${id}`)
      .then(() => {
        loadMilkEntries();

        showSnackbar(
          "Milk Entry Deleted Successfully",
          "success"
        );
      })
      .catch((error) => {
        console.error("Delete Error:", error);

        showSnackbar(
          error.response?.data?.message ||
            "Failed to Delete Milk Entry",
          "error"
        );
      });
  };

  // Save or Update Milk Entry

  const saveMilkEntry = () => {
    if (
      !milkEntry.farmerId ||
      !validPricing ||
      !Number.isFinite(Number(milkEntry.quantity)) ||
      Number(milkEntry.quantity) <= 0 ||
      displayedRate === "" ||
      !Number.isFinite(displayedRate) ||
      displayedRate <= 0
    ) {
      showSnackbar(
        "Select a farmer, valid date, quantity, fat and applicable rate",
        "error"
      );

      return;
    }

    const request = {
      farmer: {
        id: Number(milkEntry.farmerId),
      },
      collectionDate: milkEntry.collectionDate,
      shift: milkEntry.shift,
      milkType: milkEntry.milkType,
      quantity: Number(milkEntry.quantity),
      fat: Number(milkEntry.fat),
    };

    if (editingId !== null) {
      api
        .put(`/milk/${editingId}`, request)
        .then(() => {
          handleClose();
          loadMilkEntries();

          showSnackbar(
            "Milk Entry Updated Successfully",
            "success"
          );
        })
        .catch((error) => {
          console.error("Update Error:", error);

          showSnackbar(
            error.response?.data?.message ||
              "Failed to Update Milk Entry",
            "error"
          );
        });
    } else {
      api
        .post("/milk", request)
        .then(() => {
          handleClose();
          loadMilkEntries();

          showSnackbar(
            "Milk Entry Added Successfully",
            "success"
          );
        })
        .catch((error) => {
          console.error("Save Error:", error);

          showSnackbar(
            error.response?.data?.message ||
              "Failed to Save Milk Entry",
            "error"
          );
        });
    }
  };

  // Desktop DataGrid Columns

  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 70,
    },
    {
      field: "farmerName",
      headerName: "Farmer",
      flex: 1,
      minWidth: 160,
      renderCell: (params) =>
        params.row?.farmer?.farmerName || "Unknown",
    },
    {
      field: "collectionDate",
      headerName: "Date",
      width: 120,
    },
    {
      field: "shift",
      headerName: "Shift",
      width: 110,
    },
    {
      field: "milkType",
      headerName: "Milk Type",
      width: 120,
    },
    {
      field: "quantity",
      headerName: "Qty (L)",
      width: 100,
    },
    {
      field: "fat",
      headerName: "Fat",
      width: 90,
    },
    {
      field: "ratePerLiter",
      headerName: "Rate",
      width: 100,
    },
    {
      field: "totalAmount",
      headerName: "Amount",
      width: 120,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 130,
      sortable: false,
      filterable: false,

      renderCell: (params) => (
        <>
          <Tooltip title="Edit">
            <IconButton
              color="primary"
              aria-label="Edit milk entry"
              onClick={() => handleEdit(params.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton
              color="error"
              aria-label="Delete milk entry"
              onClick={() =>
                handleDelete(params.row.id)
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  // Search and Filters

  const filteredMilkEntries = milkEntries.filter(
    (entry) => {
      const farmerName =
        entry.farmer?.farmerName?.toLowerCase() || "";

      const search = searchText.toLowerCase();

      const matchesSearch =
        farmerName.includes(search);

      const matchesMilkType =
        filterMilkType === "" ||
        entry.milkType?.toUpperCase() === filterMilkType;

      const matchesShift =
        filterShift === "" ||
        entry.shift?.toUpperCase() === filterShift;

      return (
        matchesSearch &&
        matchesMilkType &&
        matchesShift
      );
    }
  );

  // Mobile Pagination

  const pageCount = Math.max(
    1,
    Math.ceil(filteredMilkEntries.length / pageSize)
  );

  const currentPage = Math.min(
    mobilePage,
    pageCount
  );

  const visibleEntries = filteredMilkEntries.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setMobilePage(1);
  }, [
    searchText,
    filterMilkType,
    filterShift,
  ]);

  const formatCurrency = (amount) =>
    Number(amount ?? 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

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

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            flexDirection: {
              xs: "column",
              sm: "row",
            },
            gap: 1.5,
            mb: {
              xs: 2,
              md: 3,
            },
          }}
        >
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              fontSize: {
                xs: "1.5rem",
                md: "2.125rem",
              },
            }}
          >
            Milk Entries
          </Typography>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{
              minHeight: 44,
              borderRadius: "12px",
            }}
          >
            Add Milk Entry
          </Button>
        </Box>

        {/* Search and Filters */}

        <Box
          sx={{
            display: "flex",
            gap: {
              xs: 1.5,
              md: 2,
            },
            mb: 3,
            flexWrap: "wrap",
            minWidth: 0,
          }}
        >
          <TextField
            label="Search Farmer"
            size="small"
            value={searchText}
            onChange={(e) =>
              setSearchText(e.target.value)
            }
            sx={{
              width: {
                xs: "100%",
                sm: 220,
              },
              minWidth: 0,
            }}
          />

          <TextField
            select
            label="Milk Type"
            size="small"
            value={filterMilkType}
            onChange={(e) =>
              setFilterMilkType(e.target.value)
            }
            sx={{
              flex: {
                xs: "1 1 calc(50% - 12px)",
                sm: "0 0 160px",
              },
              minWidth: 0,
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="COW">Cow</MenuItem>
            <MenuItem value="BUFFALO">Buffalo</MenuItem>
          </TextField>

          <TextField
            select
            label="Shift"
            size="small"
            value={filterShift}
            onChange={(e) =>
              setFilterShift(e.target.value)
            }
            sx={{
              flex: {
                xs: "1 1 calc(50% - 12px)",
                sm: "0 0 160px",
              },
              minWidth: 0,
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="MORNING">Morning</MenuItem>
            <MenuItem value="EVENING">Evening</MenuItem>
          </TextField>

          <Button
            variant="outlined"
            sx={{
              width: {
                xs: "100%",
                sm: "auto",
              },
              minHeight: 40,
              borderRadius: "10px",
            }}
            onClick={() => {
              setSearchText("");
              setFilterMilkType("");
              setFilterShift("");
            }}
          >
            Clear Filters
          </Button>
        </Box>

        {/* Mobile Card Layout */}

        {isMobile ? (
          <Stack spacing={1.5}>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {filteredMilkEntries.length} milk entries
            </Typography>

            {visibleEntries.length === 0 && (
              <Alert severity="info">
                No milk entries found.
              </Alert>
            )}

            {visibleEntries.map((entry) => (
              <Card
                key={entry.id}
                elevation={0}
                sx={{
                  borderRadius: "16px",
                  border: "1px solid",
                  borderColor: "divider",
                  minWidth: 0,
                  bgcolor: "background.paper",
                  backgroundImage: "none",
                }}
              >
                <CardContent
                  sx={{
                    p: 2,
                    "&:last-child": {
                      pb: 2,
                    },
                  }}
                >
                  {/* Farmer Details */}

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    gap={1}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        fontWeight={700}
                        sx={{
                          overflowWrap: "anywhere",
                        }}
                      >
                        {entry.farmer?.farmerName ||
                          "Unknown"}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        #{entry.id} ·{" "}
                        {entry.collectionDate}
                      </Typography>
                    </Box>

                    <Chip
                      size="small"
                      label={entry.milkType}
                      color={
                        entry.milkType === "BUFFALO"
                          ? "secondary"
                          : "primary"
                      }
                      variant="outlined"
                      sx={{ flexShrink: 0 }}
                    />
                  </Stack>

                  {/* Milk Entry Details */}

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(2, minmax(0, 1fr))",
                      gap: 1.5,
                      my: 2,
                    }}
                  >
                    {[
                      ["Shift", entry.shift],
                      ["Quantity", `${entry.quantity} L`],
                      ["Fat", `${entry.fat}%`],
                      [
                        "Rate / L",
                        formatCurrency(entry.ratePerLiter),
                      ],
                    ].map(([label, value]) => (
                      <Box
                        key={label}
                        sx={{ minWidth: 0 }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {label}
                        </Typography>

                        <Typography
                          fontWeight={600}
                          sx={{
                            overflowWrap: "anywhere",
                            fontSize: "0.9rem",
                          }}
                        >
                          {value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* Total Amount */}

                  <Box
                    sx={{
                      borderTop: "1px solid",
                      borderColor: "divider",
                      pt: 1.5,
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Total Amount
                    </Typography>

                    <Typography
                      variant="h6"
                      fontWeight={700}
                      color="success.main"
                      sx={{
                        overflowWrap: "anywhere",
                      }}
                    >
                      {formatCurrency(entry.totalAmount)}
                    </Typography>
                  </Box>

                  {/* Edit and Delete */}

                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ mt: 1.5 }}
                  >
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<EditIcon />}
                      onClick={() => handleEdit(entry)}
                      sx={{
                        minHeight: 44,
                        borderRadius: "10px",
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={() =>
                        handleDelete(entry.id)
                      }
                      sx={{
                        minHeight: 44,
                        borderRadius: "10px",
                      }}
                    >
                      Delete
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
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
                  py: 2,
                }}
              />
            )}
          </Stack>
        ) : (
          /* Desktop DataGrid */

          <Paper
            elevation={0}
            sx={{
              height: 600,
              borderRadius: "16px",
              width: "100%",
              minWidth: 0,
              overflow: "hidden",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <DataGrid
              rows={filteredMilkEntries}
              columns={columns}
              pageSizeOptions={[5, 10, 20]}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 5,
                  },
                },
              }}
              sx={{
                border: "none",
              }}
            />
          </Paper>
        )}

        {/* Add / Edit Milk Entry Dialog */}

        <Dialog
          open={open}
          onClose={handleClose}
          fullWidth
          maxWidth="sm"
          fullScreen={isMobile}
        >
          <DialogTitle fontWeight={700}>
            {editingId !== null
              ? "Edit Milk Entry"
              : "Add Milk Entry"}
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2} mt={1}>
              {/* Farmer */}

              <TextField
                select
                fullWidth
                label="Farmer"
                value={milkEntry.farmerId}
                onChange={(e) =>
                  setMilkEntry({
                    ...milkEntry,
                    farmerId: e.target.value,
                  })
                }
              >
                {farmers.map((farmer) => (
                  <MenuItem
                    key={farmer.id}
                    value={farmer.id}
                  >
                    {farmer.farmerName}
                  </MenuItem>
                ))}
              </TextField>

              {/* Collection Date */}

              <LocalizationProvider
                dateAdapter={AdapterDayjs}
              >
                <DatePicker
                  label="Collection Date"
                  value={
                    milkEntry.collectionDate
                      ? dayjs(milkEntry.collectionDate)
                      : null
                  }
                  onChange={(newValue) =>
                    setMilkEntry({
                      ...milkEntry,
                      collectionDate: newValue
                        ? newValue.format("YYYY-MM-DD")
                        : "",
                    })
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                    },
                  }}
                />
              </LocalizationProvider>

              {/* Shift */}

              <TextField
                select
                fullWidth
                label="Shift"
                value={milkEntry.shift}
                onChange={(e) =>
                  setMilkEntry({
                    ...milkEntry,
                    shift: e.target.value,
                  })
                }
              >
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
                fullWidth
                label="Milk Type"
                value={milkEntry.milkType}
                onChange={(e) =>
                  setMilkEntry({
                    ...milkEntry,
                    milkType: e.target.value,
                  })
                }
              >
                <MenuItem value="COW">
                  Cow
                </MenuItem>

                <MenuItem value="BUFFALO">
                  Buffalo
                </MenuItem>
              </TextField>

              {/* Quantity */}

              <TextField
                fullWidth
                label="Quantity (Litres)"
                type="number"
                value={milkEntry.quantity}
                onChange={(e) =>
                  setMilkEntry({
                    ...milkEntry,
                    quantity: e.target.value,
                  })
                }
                slotProps={{
                  htmlInput: {
                    min: 0,
                    step: "any",
                  },
                }}
              />

              {/* Fat Percentage */}

              <TextField
                fullWidth
                label="Fat %"
                type="number"
                value={milkEntry.fat}
                onChange={(e) =>
                  setMilkEntry({
                    ...milkEntry,
                    fat: e.target.value,
                  })
                }
                slotProps={{
                  htmlInput: {
                    min: 0,
                    max: 100,
                    step: "any",
                  },
                }}
              />

              {/* Automatic Rate */}

              <TextField
                label="Rate Per Liter (₹)"
                type="number"
                value={displayedRate}
                fullWidth
                slotProps={{
                  input: {
                    readOnly: true,
                  },
                }}
              />

              {/* Automatic Total Amount */}

              <TextField
                label="Total Amount (₹)"
                fullWidth
                value={displayedTotal}
                slotProps={{
                  input: {
                    readOnly: true,
                  },
                }}
              />

              {displayedTotal !== "" && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: "12px",
                    bgcolor: "action.hover",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Calculated Total Amount
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={700}
                    color="success.main"
                  >
                    {formatCurrency(displayedTotal)}
                  </Typography>
                </Box>
              )}
            </Stack>
          </DialogContent>

          {/* Dialog Buttons */}

          <DialogActions
            sx={{
              p: 2,
              gap: 1,
            }}
          >
            <Button
              fullWidth={isMobile}
              variant="outlined"
              onClick={handleClose}
              sx={{
                minHeight: 44,
                borderRadius: "10px",
              }}
            >
              Cancel
            </Button>

            <Button
              fullWidth={isMobile}
              variant="contained"
              onClick={saveMilkEntry}
              sx={{
                minHeight: 44,
                borderRadius: "10px",
              }}
            >
              {editingId !== null
                ? "Update"
                : "Save"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>

      {/* Snackbar Notifications */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() =>
          setSnackbar({
            ...snackbar,
            open: false,
          })
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: isMobile
            ? "center"
            : "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar({
              ...snackbar,
              open: false,
            })
          }
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}
