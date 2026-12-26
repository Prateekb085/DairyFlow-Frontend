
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
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";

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

export default function MilkRates() {
  const [rates, setRates] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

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

  const fetchRates = async () => {
    setLoading(true);

    try {
      const response = await api.get("/rates");
      setRates(response.data);
    } catch (error) {
      notify(
        error.response?.data?.message ||
          "Failed to load milk rates",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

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

  const cowRates = rates.filter(
    (rate) => rate.milkType === "COW"
  ).length;

  const buffaloRates = rates.filter(
    (rate) => rate.milkType === "BUFFALO"
  ).length;

  const summaryCards = [
    { label: "Total Rates", value: rates.length },
    { label: "Cow Rates", value: cowRates },
    { label: "Buffalo Rates", value: buffaloRates },
  ];

  return (
    <DashboardLayout>
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Typography variant="h4" fontWeight={700}>
        Milk Rates
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage fat-based milk pricing and effective dates.
      </Typography>

      {/* Summary cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 3,
        }}
      >
        {summaryCards.map((card) => (
          <Paper
            key={card.label}
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              border: 1,
              borderColor: "divider",
            }}
          >
            <CurrencyRupeeIcon color="primary" />

            <Typography color="text.secondary">
              {card.label}
            </Typography>

            <Typography variant="h4" fontWeight={700}>
              {card.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Add rate form */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 3,
          borderRadius: 4,
          border: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" fontWeight={700} mb={2}>
          Add New Milk Rate
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <TextField
              select
              fullWidth
              label="Milk Type"
              name="milkType"
              value={form.milkType}
              onChange={handleChange}
            >
              <MenuItem value="COW">Cow</MenuItem>
              <MenuItem value="BUFFALO">Buffalo</MenuItem>
            </TextField>

            <TextField
              fullWidth
              required
              label="Fat (%)"
              name="fat"
              type="number"
              value={form.fat}
              onChange={handleChange}
              inputProps={{
                min: 0,
                max: 100,
                step: "any",
              }}
            />

            <TextField
              fullWidth
              required
              label="Rate per Litre (₹)"
              name="ratePerLiter"
              type="number"
              value={form.ratePerLiter}
              onChange={handleChange}
              inputProps={{
                min: 0.01,
                step: "any",
              }}
            />

            <TextField
              fullWidth
              required
              label="Effective Date"
              name="effectiveDate"
              type="date"
              value={form.effectiveDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          <Alert severity="info" sx={{ mt: 2 }}>
            Rates are date-based. Existing milk collection
            amounts are not automatically changed when a new
            rate is added.
          </Alert>

          <Button
            type="submit"
            variant="contained"
            startIcon={
              saving ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <AddIcon />
              )
            }
            disabled={saving}
            sx={{
              mt: 2,
              px: 4,
              py: 1.3,
              borderRadius: 3,
              width: { xs: "100%", sm: "auto" },
            }}
          >
            {saving ? "Saving..." : "Add Milk Rate"}
          </Button>
        </Box>
      </Paper>

      {/* Rate history */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 4,
          border: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" fontWeight={700} mb={2}>
          Milk Rate History
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search milk rates..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            size="small"
            label="Milk Type"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
            sx={{ minWidth: { sm: 160 } }}
          >
            <MenuItem value="ALL">All Types</MenuItem>
            <MenuItem value="COW">Cow</MenuItem>
            <MenuItem value="BUFFALO">Buffalo</MenuItem>
          </TextField>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchRates}
            disabled={loading}
          >
            Refresh
          </Button>
        </Stack>

        {loading ? (
          <Box sx={{ textAlign: "center", py: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow
                  sx={{ backgroundColor: "action.hover" }}
                >
                  <TableCell><b>Milk Type</b></TableCell>
                  <TableCell><b>Fat (%)</b></TableCell>
                  <TableCell><b>Rate / Litre</b></TableCell>
                  <TableCell><b>Effective Date</b></TableCell>
                  <TableCell><b>Date Status</b></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredRates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No milk rates found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRates.map((rate) => (
                    <TableRow key={rate.id} hover>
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

                      <TableCell sx={{ fontWeight: 600 }}>
                        ₹{Number(rate.ratePerLiter).toFixed(2)}
                      </TableCell>

                      <TableCell>
                        {rate.effectiveDate
                          .split("-")
                          .reverse()
                          .join("-")}
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={
                            rate.effectiveDate > getToday()
                              ? "Upcoming"
                              : "Effective date reached"
                          }
                          color={
                            rate.effectiveDate > getToday()
                              ? "warning"
                              : "success"
                          }
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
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
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
    </DashboardLayout>
  );
}
