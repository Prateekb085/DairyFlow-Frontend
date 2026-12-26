
import React, { useEffect, useRef, useState } from "react";

import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocalDrinkIcon from "@mui/icons-material/LocalDrink";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import PaymentIcon from "@mui/icons-material/Payment";
import AddIcon from "@mui/icons-material/Add";
import GroupsIcon from "@mui/icons-material/Groups";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

// Utility Functions

const today = () => {
  const d = new Date();

  return `${d.getFullYear()}-${String(
    d.getMonth() + 1
  ).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const emptyCustomer = {
  name: "",
  mobileNumber: "",
  email: "",
  address: "",
};

const emptyBill = () => ({
  fromDate: today(),
  toDate: today(),
  totalMilkQuantity: "",
  ratePerLiter: "",
});

const validDecimal = (v) =>
  /^\d+(\.\d{1,2})?$/.test(v) &&
  Number(v) > 0 &&
  Number(v) <= 99999999.99;

const previewAmount = (f) => {
  if (
    !validDecimal(f.totalMilkQuantity) ||
    !validDecimal(f.ratePerLiter)
  ) {
    return 0;
  }

  const cents = (v) =>
    BigInt(v.split(".")[0]) * 100n +
    BigInt((v.split(".")[1] || "").padEnd(2, "0"));

  return (
    Number(
      (cents(f.totalMilkQuantity) *
        cents(f.ratePerLiter) +
        50n) /
        100n
    ) / 100
  );
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "-";

  const parts = String(date).split("-");

  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }

  return date;
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  fallback;

// Razorpay Script Loader

let razorpayScriptPromise = null;

const loadRazorpayScript = () => {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        resolve(Boolean(window.Razorpay));
      };

      script.onerror = () => {
        script.remove();
        resolve(false);
      };

      document.body.appendChild(script);
    }).then((loaded) => {
      if (!loaded) {
        razorpayScriptPromise = null;
      }

      return loaded;
    });
  }

  return razorpayScriptPromise;
};

// Responsive Summary Card

function SummaryCard({ title, value, icon, color }) {
  return (
    <Card
      variant="outlined"
      sx={{
        minWidth: 0,
        height: "100%",
        borderRadius: {
          xs: "14px",
          md: "20px",
        },
        bgcolor: "background.paper",
        backgroundImage: "none",
        color: "text.primary",
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, md: 2.5 },
          "&:last-child": {
            pb: { xs: 1.5, md: 2.5 },
          },
        }}
      >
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
                mb: 0.5,
              }}
            >
              {title}
            </Typography>

            <Typography
              fontWeight={700}
              sx={{
                fontSize: {
                  xs: "1.2rem",
                  sm: "1.4rem",
                  md: "1.6rem",
                },
                overflowWrap: "anywhere",
                color: `${color}.main`,
              }}
            >
              {value}
            </Typography>
          </Box>

          <Box
            sx={{
              width: { xs: 34, md: 48 },
              height: { xs: 34, md: 48 },
              flexShrink: 0,
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: `${color}.main`,
              color: `${color}.contrastText`,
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

// Main Customer Bills Component

function CustomerBills() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [bills, setBills] = useState([]);

  const [customersLoading, setCustomersLoading] =
    useState(false);

  const [billsLoading, setBillsLoading] =
    useState(false);

  const [payingBillId, setPayingBillId] =
    useState(null);

  const [message, setMessage] = useState(null);

  const [dialog, setDialog] = useState(null);

  const [customerForm, setCustomerForm] =
    useState(emptyCustomer);

  const [billForm, setBillForm] = useState(emptyBill);

  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const saveLock = useRef(false);
  const requestIdRef = useRef(0);
  const paymentLockRef = useRef(false);

  const showMessage = (severity, text) => {
    setMessage({ severity, text });
  };

  // Fetch Customers

  const fetchCustomers = async () => {
    try {
      setCustomersLoading(true);

      const response = await api.get("/customers");

      setCustomers(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      showMessage(
        "error",
        getErrorMessage(
          error,
          "Unable to fetch customers."
        )
      );
    } finally {
      setCustomersLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();

    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  // Fetch Customer Bills

  const fetchBills = async (
    id,
    clearMessage = true
  ) => {
    const requestId = ++requestIdRef.current;

    setCustomerId(id);
    setBills([]);

    if (clearMessage) {
      setMessage(null);
    }

    if (!id) {
      setBillsLoading(false);
      return true;
    }

    try {
      setBillsLoading(true);

      const response = await api.get(
        `/customers/${id}/bills`
      );

      if (requestId !== requestIdRef.current) {
        return false;
      }

      setBills(
        Array.isArray(response.data)
          ? response.data
          : []
      );

      return true;
    } catch (error) {
      if (requestId === requestIdRef.current) {
        showMessage(
          "error",
          getErrorMessage(
            error,
            "Unable to fetch customer bills."
          )
        );
      }

      return false;
    } finally {
      if (requestId === requestIdRef.current) {
        setBillsLoading(false);
      }
    }
  };

  // Open Add or Edit Customer Dialog

  const openCustomer = (customer = null) => {
    setEditId(customer?.id ?? null);

    setCustomerForm(
      customer
        ? Object.fromEntries(
            Object.keys(emptyCustomer).map((k) => [
              k,
              customer[k] ?? "",
            ])
          )
        : { ...emptyCustomer }
    );

    setFormError("");
    setDialog("customer");
  };

  const closeDialog = () => {
    if (!saveLock.current) {
      setDialog(null);
    }
  };

  // Save Customer

  const saveCustomer = async (event) => {
    event.preventDefault();

    if (saveLock.current) return;

    const data = Object.fromEntries(
      Object.entries(customerForm).map(([k, v]) => [
        k,
        v.trim(),
      ])
    );

    if (
      !data.name ||
      !/^\d{10}$/.test(data.mobileNumber) ||
      (data.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          data.email
        )) ||
      Object.values(data).some((v) => v.length > 255)
    ) {
      setFormError(
        "Enter a name, valid 10-digit mobile number and valid optional email. Maximum 255 characters per field."
      );

      return;
    }

    saveLock.current = true;

    setSaving(true);
    setFormError("");

    try {
      const response = editId
        ? await api.put(`/customers/${editId}`, data)
        : await api.post("/customers", data);

      const saved = response.data;

      setCustomers((prev) => [
        ...prev.filter(
          (c) => String(c.id) !== String(saved.id)
        ),
        saved,
      ]);

      setDialog(null);

      const refreshed = await fetchBills(
        saved.id,
        false
      );

      if (refreshed) {
        showMessage(
          "success",
          editId
            ? "Customer updated successfully."
            : "Customer added successfully."
        );
      }
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Unable to save customer."
        )
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  // Generate Customer Bill

  const saveBill = async (event) => {
    event.preventDefault();

    if (saveLock.current) return;

    const f = billForm;

    if (
      !customerId ||
      !f.fromDate ||
      !f.toDate ||
      f.fromDate > f.toDate ||
      f.toDate > today() ||
      !validDecimal(f.totalMilkQuantity) ||
      !validDecimal(f.ratePerLiter) ||
      previewAmount(f) <= 0 ||
      previewAmount(f) > 9999999999.99
    ) {
      setFormError(
        "Select valid dates and positive quantity/rate with at most two decimal places. Check the bill amount."
      );

      return;
    }

    saveLock.current = true;

    setSaving(true);
    setFormError("");

    try {
      await api.post(
        `/customers/${customerId}/bills`,
        null,
        { params: f }
      );

      setDialog(null);

      if (await fetchBills(customerId, false)) {
        showMessage(
          "success",
          "Bill generated successfully."
        );
      }
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Unable to generate bill."
        )
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  // Finish Razorpay Payment

  const finishPayment = () => {
    paymentLockRef.current = false;
    setPayingBillId(null);
  };

  // Razorpay Customer Payment

  const payBill = async (bill) => {
    if (
      paymentLockRef.current ||
      bill.status !== "PENDING"
    ) {
      return;
    }

    paymentLockRef.current = true;

    const selectedCustomerId = customerId;

    let verificationStarted = false;

    try {
      setPayingBillId(bill.id);
      setMessage(null);

      const scriptLoaded =
        await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay Checkout."
        );
      }

      const orderResponse = await api.post(
        `/razorpay/customer-bill/${bill.id}`
      );

      const order = orderResponse.data;

      if (
        !order?.keyId ||
        !order?.orderId ||
        !order?.amount ||
        !order?.currency
      ) {
        throw new Error(
          "Invalid payment order received."
        );
      }

      if (!order.keyId.startsWith("rzp_test_")) {
        throw new Error(
          "Only Razorpay test mode is enabled during development."
        );
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "DairyFlow",
        description: `Milk Bill #${bill.id}`,
        order_id: order.orderId,

        handler: async (paymentResponse) => {
          verificationStarted = true;

          try {
            await api.post(
              "/razorpay/verify-payment",
              {
                razorpayOrderId:
                  paymentResponse.razorpay_order_id,

                razorpayPaymentId:
                  paymentResponse.razorpay_payment_id,

                razorpaySignature:
                  paymentResponse.razorpay_signature,
              }
            );

            const refreshed = await fetchBills(
              selectedCustomerId,
              false
            );

            if (refreshed) {
              showMessage(
                "success",
                "Test payment successful and verified!"
              );
            } else {
              showMessage(
                "warning",
                "Payment verified, but bills could not be refreshed. Refresh before attempting another payment."
              );
            }
          } catch (error) {
            await fetchBills(
              selectedCustomerId,
              false
            );

            showMessage(
              "error",
              "Payment verification could not be confirmed. Check the payment status before retrying."
            );
          } finally {
            finishPayment();
          }
        },

        modal: {
          ondismiss: () => {
            if (!verificationStarted) {
              showMessage(
                "info",
                "Payment window closed."
              );

              finishPayment();
            }
          },
        },

        theme: {
          color: "#16a34a",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", () => {
        showMessage(
          "error",
          "Payment attempt failed. Check the checkout window or close it."
        );
      });

      razorpay.open();
    } catch (error) {
      showMessage(
        "error",
        getErrorMessage(
          error,
          error.message || "Unable to start payment."
        )
      );

      finishPayment();
    }
  };

  // Calculate Summary

  const totalBills = bills.length;

  const totalAmount = bills.reduce(
    (sum, bill) =>
      sum + Number(bill.totalAmount || 0),
    0
  );

  const paidAmount = bills
    .filter((bill) => bill.status === "PAID")
    .reduce(
      (sum, bill) =>
        sum + Number(bill.totalAmount || 0),
      0
    );

  const pendingAmount = bills
    .filter((bill) => bill.status === "PENDING")
    .reduce(
      (sum, bill) =>
        sum + Number(bill.totalAmount || 0),
      0
    );

  const selectedCustomer = customers.find(
    (customer) =>
      String(customer.id) === String(customerId)
  );

  const paymentInProgress = payingBillId !== null;

  const busy =
    paymentInProgress ||
    saving ||
    customersLoading ||
    billsLoading;

  const filteredCustomers = customers.filter((c) =>
    [c.name, c.mobileNumber, c.email, c.address].some(
      (v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(search.trim().toLowerCase())
    )
  );

  // Common Responsive Styles

  const panelStyle = {
    minWidth: 0,
    borderRadius: {
      xs: "16px",
      md: "20px",
    },
    bgcolor: "background.paper",
    backgroundImage: "none",
    color: "text.primary",
  };

  const contentStyle = {
    p: { xs: 1.5, md: 3 },
    minWidth: 0,

    "&:last-child": {
      pb: { xs: 1.5, md: 3 },
    },
  };

  const buttonStyle = {
    minHeight: 44,
    borderRadius: "10px",
    textTransform: "none",
    fontSize: {
      xs: "0.8rem",
      md: "0.875rem",
    },
  };

  const dialogFormStyle = {
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    flex: 1,
  };

  return (
    <DashboardLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          color: "text.primary",
          pb: 4,
        }}
      >
        {/* Page Header */}

        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{
            xs: "stretch",
            sm: "center",
          }}
          spacing={1.5}
          mb={{ xs: 2, md: 3 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h4"
              fontWeight={700}
              sx={{
                fontSize: {
                  xs: "1.5rem",
                  md: "2rem",
                },
              }}
            >
              Customer Milk Bills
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
              View customer bills and manage milk
              payments.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            disabled={busy}
            onClick={() => {
              fetchCustomers();

              if (customerId) {
                fetchBills(customerId);
              }
            }}
            sx={buttonStyle}
          >
            Refresh
          </Button>
        </Stack>

        {/* Customer Management Buttons */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(3, minmax(0, 1fr))",
            },
            gap: 1.5,
            mb: { xs: 2, md: 3 },
          }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            disabled={busy}
            onClick={() => openCustomer()}
            sx={buttonStyle}
          >
            Add Customer
          </Button>

          <Button
            variant="outlined"
            startIcon={
              isMobile ? undefined : <GroupsIcon />
            }
            disabled={busy}
            onClick={() => {
              setSearch("");
              setDialog("manage");
            }}
            sx={buttonStyle}
          >
            Manage Customers ({customers.length})
          </Button>

          <Button
            variant="contained"
            color="success"
            startIcon={<ReceiptLongIcon />}
            disabled={busy || !selectedCustomer}
            onClick={() => {
              setBillForm(emptyBill());
              setFormError("");
              setDialog("bill");
            }}
            sx={{
              ...buttonStyle,
              gridColumn: {
                xs: "1 / -1",
                sm: "auto",
              },
            }}
          >
            Generate Bill
          </Button>
        </Box>

        {/* Summary Cards */}

        <Typography
          variant="body2"
          color="text.secondary"
          mb={1}
        >
          Summary for selected customer
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: { xs: 1, md: 2 },
            mb: { xs: 2, md: 3 },
            minWidth: 0,
          }}
        >
          <SummaryCard
            title="Total Bills"
            value={totalBills}
            icon={<ReceiptLongIcon />}
            color="primary"
          />

          <SummaryCard
            title="Total Bill Amount"
            value={formatCurrency(totalAmount)}
            icon={<CurrencyRupeeIcon />}
            color="info"
          />

          <SummaryCard
            title="Paid Amount"
            value={formatCurrency(paidAmount)}
            icon={<CheckCircleOutlineIcon />}
            color="success"
          />

          <SummaryCard
            title="Pending Amount"
            value={formatCurrency(pendingAmount)}
            icon={<AccountBalanceWalletIcon />}
            color="warning"
          />
        </Box>

        {/* Customer Selection */}

        <Card
          variant="outlined"
          sx={{
            ...panelStyle,
            mb: { xs: 2, md: 3 },
          }}
        >
          <CardContent sx={contentStyle}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              mb={2}
            >
              <PersonOutlineIcon color="primary" />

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
                Select Customer
              </Typography>
            </Stack>

            <Autocomplete
              fullWidth
              size={isMobile ? "small" : "medium"}
              options={customers}
              value={selectedCustomer || null}
              disabled={busy}
              loading={customersLoading}
              isOptionEqualToValue={(a, b) =>
                String(a.id) === String(b.id)
              }
              getOptionLabel={(c) =>
                `${c.name} - ${c.mobileNumber}`
              }
              onChange={(_, c) =>
                fetchBills(c?.id ?? "")
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search or select customer"
                />
              )}
              sx={{ minWidth: 0 }}
            />

            {customersLoading && (
              <Typography
                variant="body2"
                color="text.secondary"
                mt={2}
              >
                Loading customers...
              </Typography>
            )}

            {selectedCustomer && (
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  bgcolor: "action.hover",
                  borderRadius: "12px",
                  overflowWrap: "anywhere",
                }}
              >
                <Typography fontWeight={700}>
                  {selectedCustomer.name}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {selectedCustomer.mobileNumber}
                </Typography>

                {selectedCustomer.email && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {selectedCustomer.email}
                  </Typography>
                )}

                {selectedCustomer.address && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {selectedCustomer.address}
                  </Typography>
                )}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Add / Edit Customer Dialog */}

        <Dialog
          open={dialog === "customer"}
          onClose={closeDialog}
          fullScreen={isMobile}
          fullWidth
          maxWidth="sm"
        >
          <Box
            component="form"
            onSubmit={saveCustomer}
            sx={dialogFormStyle}
          >
            <DialogTitle fontWeight={700}>
              {editId ? "Edit Customer" : "Add Customer"}
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2} pt={1}>
                {formError && (
                  <Alert severity="error">
                    {formError}
                  </Alert>
                )}

                {Object.entries({
                  name: "Customer name",
                  mobileNumber: "Mobile number",
                  email: "Email (optional)",
                  address: "Address (optional)",
                }).map(([key, label]) => (
                  <TextField
                    key={key}
                    label={label}
                    value={customerForm[key]}
                    required={
                      key === "name" ||
                      key === "mobileNumber"
                    }
                    disabled={saving}
                    fullWidth
                    multiline={key === "address"}
                    minRows={
                      key === "address" ? 2 : undefined
                    }
                    type={
                      key === "email" ? "email" : "text"
                    }
                    slotProps={{
                      htmlInput: {
                        maxLength:
                          key === "mobileNumber"
                            ? 10
                            : 255,

                        inputMode:
                          key === "mobileNumber"
                            ? "numeric"
                            : undefined,
                      },
                    }}
                    onChange={(e) =>
                      setCustomerForm((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                  />
                ))}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button
                fullWidth={isMobile}
                variant="outlined"
                disabled={saving}
                onClick={closeDialog}
                sx={buttonStyle}
              >
                Cancel
              </Button>

              <Button
                fullWidth={isMobile}
                type="submit"
                variant="contained"
                disabled={saving}
                sx={buttonStyle}
              >
                {saving ? "Saving..." : "Save Customer"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        {/* Manage Customers Dialog */}

        <Dialog
          open={dialog === "manage"}
          onClose={closeDialog}
          fullScreen={isMobile}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle fontWeight={700}>
            Manage Customers
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <TextField
                fullWidth
                size="small"
                label="Search customers"
                placeholder="Name, mobile, email or address"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              <Typography
                variant="body2"
                color="text.secondary"
              >
                {filteredCustomers.length} customers
              </Typography>

              {!filteredCustomers.length && (
                <Alert severity="info">
                  No matching customers.
                </Alert>
              )}

              {filteredCustomers.map((c) => (
                <Card
                  key={c.id}
                  variant="outlined"
                  sx={{
                    borderRadius: "12px",
                    minWidth: 0,
                  }}
                >
                  <CardContent
                    sx={{
                      p: 1.5,
                      "&:last-child": { pb: 1.5 },
                    }}
                  >
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      justifyContent="space-between"
                      alignItems={{
                        xs: "stretch",
                        sm: "center",
                      }}
                      spacing={1.5}
                    >
                      <Box
                        sx={{
                          minWidth: 0,
                          overflowWrap: "anywhere",
                        }}
                      >
                        <Typography fontWeight={700}>
                          {c.name}
                        </Typography>

                        <Typography
                          color="text.secondary"
                          variant="body2"
                        >
                          {c.mobileNumber}
                        </Typography>

                        {c.email && (
                          <Typography variant="body2">
                            {c.email}
                          </Typography>
                        )}

                        {c.address && (
                          <Typography variant="body2">
                            {c.address}
                          </Typography>
                        )}
                      </Box>

                      <Stack
                        direction="row"
                        spacing={1}
                      >
                        <Button
                          fullWidth={isMobile}
                          variant="outlined"
                          onClick={() => {
                            setDialog(null);
                            fetchBills(c.id);
                          }}
                          sx={buttonStyle}
                        >
                          View Bills
                        </Button>

                        <Button
                          fullWidth={isMobile}
                          variant="contained"
                          onClick={() => openCustomer(c)}
                          sx={buttonStyle}
                        >
                          Edit
                        </Button>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              fullWidth={isMobile}
              variant="outlined"
              onClick={closeDialog}
              sx={buttonStyle}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Generate Milk Bill Dialog */}

        <Dialog
          open={dialog === "bill"}
          onClose={closeDialog}
          fullScreen={isMobile}
          fullWidth
          maxWidth="sm"
        >
          <Box
            component="form"
            onSubmit={saveBill}
            sx={dialogFormStyle}
          >
            <DialogTitle fontWeight={700}>
              Generate Milk Bill
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2} pt={1}>
                {formError && (
                  <Alert severity="error">
                    {formError}
                  </Alert>
                )}

                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: "action.hover",
                    borderRadius: "12px",
                    overflowWrap: "anywhere",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Selected Customer
                  </Typography>

                  <Typography fontWeight={700}>
                    {selectedCustomer?.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {selectedCustomer?.mobileNumber}
                  </Typography>
                </Box>

                {Object.entries({
                  fromDate: "From date",
                  toDate: "To date",
                  totalMilkQuantity:
                    "Milk quantity (litres)",
                  ratePerLiter: "Rate per litre (₹)",
                }).map(([key, label]) => {
                  const date = key.endsWith("Date");

                  return (
                    <TextField
                      key={key}
                      label={label}
                      required
                      fullWidth
                      disabled={saving}
                      type={date ? "date" : "text"}
                      slotProps={{
                        inputLabel: date
                          ? { shrink: true }
                          : undefined,

                        htmlInput: date
                          ? {
                              max: today(),
                              min:
                                key === "toDate"
                                  ? billForm.fromDate
                                  : undefined,
                            }
                          : {
                              inputMode: "decimal",
                            },
                      }}
                      value={billForm[key]}
                      onChange={(e) =>
                        setBillForm((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                    />
                  );
                })}

                {/* Automatic Amount Preview */}

                <Box
                  sx={{
                    bgcolor: "action.hover",
                    p: 2,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography color="text.secondary">
                    Estimated bill amount
                  </Typography>

                  <Typography
                    fontWeight={700}
                    color="success.main"
                    sx={{
                      fontSize: {
                        xs: "1.6rem",
                        md: "2rem",
                      },
                      overflowWrap: "anywhere",
                      my: 0.5,
                    }}
                  >
                    {formatCurrency(
                      previewAmount(billForm)
                    )}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Final amount is calculated by the
                    server.
                  </Typography>
                </Box>
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button
                fullWidth={isMobile}
                variant="outlined"
                disabled={saving}
                onClick={closeDialog}
                sx={buttonStyle}
              >
                Cancel
              </Button>

              <Button
                fullWidth={isMobile}
                type="submit"
                variant="contained"
                color="success"
                disabled={saving}
                sx={buttonStyle}
              >
                {saving
                  ? "Generating..."
                  : "Generate Bill"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        {/* Notifications */}

        {message && (
          <Alert
            severity={message.severity}
            onClose={() => setMessage(null)}
            sx={{
              mb: 2,
              borderRadius: "12px",
              overflowWrap: "anywhere",
            }}
          >
            {message.text}
          </Alert>
        )}

        {/* Razorpay Test Mode Information */}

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
          Razorpay Test Mode: No real money is
          collected during test payments.
        </Alert>

        {/* Bill History Header */}

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          mb={2}
          gap={1}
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
            Bill History
          </Typography>

          <Chip
            label={`${totalBills} Bills`}
            color="primary"
            variant="outlined"
            size="small"
          />
        </Stack>

        {/* Loading State */}

        {billsLoading && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 5,
            }}
          >
            <CircularProgress size={30} />
          </Box>
        )}

        {/* Empty State */}

        {!billsLoading && bills.length === 0 && (
          <Card
            variant="outlined"
            sx={{
              ...panelStyle,
              textAlign: "center",
              py: { xs: 3, md: 5 },
              px: 2,
            }}
          >
            <ReceiptLongIcon
              sx={{
                fontSize: { xs: 45, md: 60 },
                color: "text.disabled",
                mb: 1,
              }}
            />

            <Typography
              variant="h6"
              fontWeight={600}
              sx={{
                fontSize: {
                  xs: "1rem",
                  md: "1.25rem",
                },
              }}
            >
              {!customerId
                ? "Select a Customer"
                : message?.severity === "error"
                  ? "Bills unavailable"
                  : "No Bills Found"}
            </Typography>

            <Typography
              color="text.secondary"
              variant="body2"
              mt={1}
            >
              {!customerId
                ? "Choose a customer to view their milk bill history."
                : message?.severity === "error"
                  ? "Check the error message and try refreshing."
                  : "No milk bills are available for this customer."}
            </Typography>
          </Card>
        )}

        {/* Responsive Bill History Cards */}

        {!billsLoading && bills.length > 0 && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                lg: "repeat(2, minmax(0, 1fr))",
              },
              gap: { xs: 1.5, md: 2.5 },
              width: "100%",
              minWidth: 0,
            }}
          >
            {bills.map((bill) => (
              <Card
                key={bill.id}
                variant="outlined"
                sx={{
                  ...panelStyle,
                  transition:
                    "box-shadow 0.2s, border-color 0.2s",

                  "@media (hover: hover)": {
                    "&:hover": {
                      boxShadow: 4,
                      borderColor: "primary.main",
                    },
                  },
                }}
              >
                <CardContent sx={contentStyle}>
                  {/* Bill ID and Status */}

                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                    mb={1.5}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{ minWidth: 0 }}
                    >
                      <ReceiptLongIcon color="primary" />

                      <Typography
                        variant="h6"
                        fontWeight={700}
                        sx={{
                          fontSize: {
                            xs: "1.05rem",
                            md: "1.25rem",
                          },
                          overflowWrap: "anywhere",
                        }}
                      >
                        Bill #{bill.id}
                      </Typography>
                    </Stack>

                    <Chip
                      label={bill.status || "UNKNOWN"}
                      color={
                        bill.status === "PAID"
                          ? "success"
                          : bill.status === "PENDING"
                            ? "warning"
                            : "default"
                      }
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  </Stack>

                  <Divider sx={{ mb: 1.5 }} />

                  {/* Billing Period */}

                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{
                      bgcolor: "action.hover",
                      p: 1.5,
                      borderRadius: "10px",
                      mb: 1.5,
                    }}
                  >
                    <CalendarMonthIcon color="action" />

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Billing Period
                      </Typography>

                      <Typography
                        fontWeight={600}
                        sx={{
                          fontSize: {
                            xs: "0.85rem",
                            md: "1rem",
                          },
                          overflowWrap: "anywhere",
                        }}
                      >
                        {formatDate(bill.fromDate)}
                        {" to "}
                        {formatDate(bill.toDate)}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Quantity and Rate */}

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(2, minmax(0, 1fr))",
                      gap: 1.5,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                    >
                      <LocalDrinkIcon
                        color="action"
                        fontSize="small"
                      />

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Milk Quantity
                        </Typography>

                        <Typography
                          fontWeight={600}
                          sx={{
                            overflowWrap: "anywhere",
                            fontSize: {
                              xs: "0.9rem",
                              md: "1rem",
                            },
                          }}
                        >
                          {bill.totalMilkQuantity} L
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                    >
                      <CurrencyRupeeIcon
                        color="action"
                        fontSize="small"
                      />

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Rate per Litre
                        </Typography>

                        <Typography
                          fontWeight={600}
                          sx={{
                            overflowWrap: "anywhere",
                            fontSize: {
                              xs: "0.9rem",
                              md: "1rem",
                            },
                          }}
                        >
                          {formatCurrency(
                            bill.ratePerLiter
                          )}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Total Bill Amount */}

                  <Box
                    sx={{
                      bgcolor: "action.hover",
                      borderRadius: "12px",
                      p: 1.5,
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Total Bill Amount
                    </Typography>

                    <Typography
                      fontWeight={700}
                      color={
                        bill.status === "PAID"
                          ? "success.main"
                          : "text.primary"
                      }
                      sx={{
                        mt: 0.5,
                        fontSize: {
                          xs: "1.6rem",
                          md: "2.125rem",
                        },
                        overflowWrap: "anywhere",
                      }}
                    >
                      {formatCurrency(
                        bill.totalAmount
                      )}
                    </Typography>
                  </Box>

                  {/* Pay Now Button */}

                  {bill.status === "PENDING" && (
                    <Button
                      fullWidth
                      variant="contained"
                      color="success"
                      disabled={busy}
                      onClick={() => payBill(bill)}
                      startIcon={
                        payingBillId === bill.id ? (
                          <CircularProgress
                            size={18}
                            color="inherit"
                          />
                        ) : (
                          <PaymentIcon />
                        )
                      }
                      sx={{
                        mt: 2,
                        minHeight: 44,
                        borderRadius: "12px",
                        fontWeight: 600,
                        textTransform: "none",
                      }}
                    >
                      {payingBillId === bill.id
                        ? "Processing Payment..."
                        : "Pay Now (Test)"}
                    </Button>
                  )}

                  {/* Paid Status */}

                  {bill.status === "PAID" && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="center"
                      spacing={1}
                      mt={2}
                      color="success.main"
                    >
                      <CheckCircleOutlineIcon />

                      <Typography fontWeight={600}>
                        Paid
                      </Typography>
                    </Stack>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>
    </DashboardLayout>
  );
}

export default CustomerBills;
