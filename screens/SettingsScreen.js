import {
  ScrollView,
  StyleSheet,
  Alert,
  View,
  StatusBar,
  Platform,
} from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { useExpense } from "../context/ExpenseContext";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";

const SettingsScreen = ({ navigation }) => {
  const { clearAllData, expenses } = useExpense();

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "Are you sure you want to clear all data? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Data",
          onPress: () => {
            clearAllData();
            Alert.alert("Success", "All data has been cleared.");
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      if (expenses.length === 0) {
        Alert.alert("No Data", "There are no expenses to export.");
        return;
      }

      const now = new Date();
      const monthNames = [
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
      const reportMonth = `${monthNames[now.getMonth()]}-${now.getFullYear()}`;
      const fileName = `Expense-Report-${reportMonth}.pdf`;

      const htmlContent = `
        <html>
          <body>
            <h1 style="text-align: center;">Expense Report - ${reportMonth}</h1>
            <table border="1" style="width: 100%; border-collapse: collapse;">
              <tr>
                <th style="padding: 8px;">Date</th>
                <th style="padding: 8px;">Category</th>
                <th style="padding: 8px;">Amount</th>
                <th style="padding: 8px;">Payment Method</th>
                <th style="padding: 8px;">Notes</th>
              </tr>
              ${expenses
                .map(
                  (e) => `
                <tr>
                  <td style="padding: 8px;">${e.date}</td>
                  <td style="padding: 8px;">${e.category}</td>
                  <td style="padding: 8px;">${e.amount}</td>
                  <td style="padding: 8px;">${e.paymentMethod || "Cash"}</td>
                  <td style="padding: 8px;">${e.notes || ""}</td>
                </tr>
              `
                )
                .join("")}
            </table>
          </body>
        </html>`;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      const newPath = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.moveAsync({ from: uri, to: newPath });

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Sharing not available on this device");
        return;
      }

      await Sharing.shareAsync(newPath, {
        mimeType: "application/pdf",
        dialogTitle: `Export Expense Report - ${reportMonth}`,
      });
    } catch (error) {
      console.error("Error exporting PDF:", error);
      Alert.alert("Export Failed", "There was an error exporting the PDF.");
    }
  };

  const handleAbout = () => {
    Alert.alert(
      "About Expense Tracker",
      "Expense Tracker v1.0.0\n\nA simple app to track your expenses and savings goals.\n\nDeveloped with React Native using Expo."
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6366F1" />
      <LinearGradient colors={["#6366F1", "#8B5CF6"]} style={styles.header}>
        <SafeAreaView>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Settings</Text>
            <Text style={styles.headerSubtitle}>Manage your app settings</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>

          <TouchableOpacity style={styles.menuItem} onPress={handleExportData}>
            <View style={styles.menuLeft}>
              <Icon name="file-pdf-box" size={24} color="#6366F1" />
              <Text style={styles.menuText}>Export Data as PDF</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleClearData}>
            <View style={styles.menuLeft}>
              <Icon name="delete" size={24} color="#EF4444" />
              <Text style={[styles.menuText, { color: "#EF4444" }]}>
                Clear All Data
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>

          <TouchableOpacity style={styles.menuItem} onPress={handleAbout}>
            <View style={styles.menuLeft}>
              <Icon name="information" size={24} color="#6366F1" />
              <Text style={styles.menuText}>About</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <Icon name="database" size={24} color="#6B7280" />
              <Text style={styles.menuText}>Storage Used</Text>
            </View>
            <Text style={styles.menuValue}>{expenses.length} expenses</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    paddingBottom: 20,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "white",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif",
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  section: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: "#1F2937",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuText: {
    marginLeft: 12,
    fontSize: 16,
    color: "#1F2937",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif",
  },
  menuValue: {
    fontSize: 14,
    color: "#6B7280",
    fontFamily: Platform.OS === "ios" ? "System" : "sans-serif",
  },
});

export default SettingsScreen;
