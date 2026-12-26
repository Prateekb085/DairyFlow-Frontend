
import { Card, CardContent, Typography, Box } from "@mui/material";

export default function StatCard({
  title,
  value,
  icon,
  color,
}) {
  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: {
          xs: 120,
          sm: 130,
          md: 145,
        },
        borderRadius: {
          xs: "16px",
          md: "20px",
        },
        boxSizing: "border-box",
        bgcolor: "background.paper",
        backgroundImage: "none",
        border: "1px solid",
        borderColor: "divider",
        transition: "all 0.3s ease",

        "@media (hover: hover) and (pointer: fine)": {
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: 4,
          },
        },
      }}
    >
      <CardContent
        sx={{
          p: {
            xs: 1.5,
            sm: 2,
            md: 3,
          },
          "&:last-child": {
            pb: {
              xs: 1.5,
              sm: 2,
              md: 3,
            },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: {
              xs: "column-reverse",
              sm: "row",
            },
            justifyContent: "space-between",
            alignItems: {
              xs: "flex-start",
              sm: "center",
            },
            gap: {
              xs: 1,
              md: 2,
            },
          }}
        >
          {/* Card Title and Value */}

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              color="text.secondary"
              sx={{
                fontSize: {
                  xs: "0.75rem",
                  sm: "0.875rem",
                  md: "1rem",
                },
                fontWeight: 500,
                lineHeight: 1.4,
                overflowWrap: "anywhere",
              }}
            >
              {title}
            </Typography>

            <Typography
              variant="h4"
              fontWeight={700}
              sx={{
                mt: 0.5,
                fontSize: {
                  xs: "1.4rem",
                  sm: "1.75rem",
                  md: "2rem",
                },
                color: "text.primary",
                overflowWrap: "anywhere",
                lineHeight: 1.3,
              }}
            >
              {value}
            </Typography>
          </Box>

          {/* Card Icon */}

          <Box
            sx={{
              width: {
                xs: 34,
                sm: 44,
                md: 52,
              },
              height: {
                xs: 34,
                sm: 44,
                md: 52,
              },
              alignSelf: {
                xs: "flex-end",
                sm: "center",
              },
              flexShrink: 0,
              borderRadius: "50%",
              bgcolor: color,
              color: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",

              "& .MuiSvgIcon-root": {
                fontSize: {
                  xs: 18,
                  sm: 22,
                  md: 26,
                },
              },
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
