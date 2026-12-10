import "angular/angular";
import "angular-route/angular-route";

import "./styles/style.css";

import loginTemplate from "./views/login.html?raw";
import dashboardTemplate from "./views/dashboard.html?raw";
import doctorsTemplate from "./views/doctors.html?raw";
import appointmentsTemplate from "./views/appointments.html?raw";

const angular = window.angular;

// Create AngularJS module
const app = angular.module("medibookAdmin", ["ngRoute"]);

// Configure routing
app.config(["$routeProvider", function ($routeProvider) {

  // Verify admin authentication
  const requireAdmin = [
    "ApiService",
    "$q",
    "$location",

    function (ApiService, $q, $location) {

      return ApiService.get("/auth/profile")

        .then(function (response) {

          if (response.data.user.role !== "admin") {
            return $q.reject("Unauthorized");
          }

          return response.data.user;

        })

        .catch(function () {

          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminUser");

          $location.path("/login");

          return $q.reject("Unauthorized");
        });
    }
  ];

  $routeProvider

    .when("/login", {
      template: loginTemplate,
      controller: "LoginController"
    })

    .when("/dashboard", {
      template: dashboardTemplate,
      controller: "DashboardController",
      resolve: {
        admin: requireAdmin
      }
    })

    .when("/doctors", {
      template: doctorsTemplate,
      controller: "DoctorController",
      resolve: {
        admin: requireAdmin
      }
    })

    .when("/appointments", {
      template: appointmentsTemplate,
      controller: "AppointmentController",
      resolve: {
        admin: requireAdmin
      }
    })

    .otherwise({
      redirectTo: "/login"
    });

}]);

// Load services and controllers
Promise.all([
  import("./services/apiService.js"),
  import("./controllers/loginController.js"),
  import("./controllers/dashboardController.js"),
  import("./controllers/doctorController.js"),
  import("./controllers/appointmentController.js")
]).then(function () {

  angular.element(document).ready(function () {
    angular.bootstrap(document, ["medibookAdmin"]);
  });

}).catch(function (error) {
  console.error("AngularJS initialization failed:", error);
});

export default app;