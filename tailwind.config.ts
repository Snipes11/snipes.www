import withMT from "@material-tailwind/react/utils/withMT";

export default withMT({
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",

  theme: {
    extend: {
      colors: {
        background: "#212121",
        foreground: "#343434",
        tickerGreen: "#5EC222",
        tickerGreenHover: "#46961B",
      },
    },
  },
  plugins: [],
});
