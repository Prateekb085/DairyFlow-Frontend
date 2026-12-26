
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";

import { useEffect, useState } from "react";
import api from "../../services/api";

export default function RecentActivity() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/milk")
      .then((response) => {
        setEntries(
          Array.isArray(response.data)
            ? response.data
            : []
        );
      })
      .catch((error) => {
        console.error("Milk API Error:", error);
        setError("Unable to load milk entries.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    const parts = String(date).split("-");

    return parts.length === 3
      ? `${parts[2]}-${parts[1]}-${parts[0]}`
      : date;
  };

  const formatAmount = (amount) => {
    return Number(amount ?? 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        borderRadius: {
          xs: "16px",
          md: "20px",
        },
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        backgroundImage: "none",
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, sm: 2, md: 3 },
          "&:last-child": {
            pb: { xs: 1.5, sm: 2, md: 3 },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            mb: 2,
          }}
        >
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              fontSize: {
                xs: "1rem",
                md: "1.25rem",
              },
            }}
          >
            Recent Milk Entries
          </Typography>

          <Chip
            label={`${entries.length} Entries`}
            size="small"
            color="primary"
            variant="outlined"
          />
        </Box>

        {/* Loading State */}

        {loading ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <CircularProgress size={28} />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : entries.length === 0 ? (
          <Typography
            color="text.secondary"
            textAlign="center"
            sx={{ py: 4 }}
          >
            No Milk Entries Found
          </Typography>
        ) : (
          <>
            {/* Mobile Card Layout */}

            <Stack
              spacing={1.5}
              sx={{
                display: {
                  xs: "flex",
                  sm: "none",
                },
              }}
            >
              {entries.map((entry) => (
                <Box
                  key={entry.id}
                  sx={{
                    p: 1.5,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.default",
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1,
                      mb: 1.5,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        fontWeight={700}
                        sx={{
                          fontSize: "0.9rem",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {entry.farmer?.farmerName || "—"}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {formatDate(entry.collectionDate)}
                      </Typography>
                    </Box>

                    <Chip
                      label={`${entry.quantity} L`}
                      color="primary"
                      size="small"
                      sx={{ flexShrink: 0 }}
                    />
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Total Amount
                    </Typography>

                    <Typography
                      fontWeight={700}
                      color="success.main"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {formatAmount(entry.totalAmount)}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>

            {/* Tablet and Desktop Table */}

            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                display: {
                  xs: "none",
                  sm: "block",
                },
                width: "100%",
                maxWidth: "100%",
                overflowX: "auto",
                borderRadius: "12px",
                border: "1px solid",
                borderColor: "divider",
                backgroundImage: "none",
              }}
            >
              <Table
                size="small"
                sx={{ minWidth: 500 }}
              >
                <TableHead>
                  <TableRow
                    sx={{ bgcolor: "action.hover" }}
                  >
                    <TableCell>
                      <b>Farmer</b>
                    </TableCell>

                    <TableCell>
                      <b>Milk</b>
                    </TableCell>

                    <TableCell>
                      <b>Amount</b>
                    </TableCell>

                    <TableCell>
                      <b>Date</b>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id} hover>
                      <TableCell>
                        {entry.farmer?.farmerName || "—"}
                      </TableCell>

                      <TableCell>
                        {entry.quantity} L
                      </TableCell>

                      <TableCell>
                        {formatAmount(entry.totalAmount)}
                      </TableCell>

                      <TableCell>
                        {formatDate(entry.collectionDate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </CardContent>
    </Card>
  );
}
