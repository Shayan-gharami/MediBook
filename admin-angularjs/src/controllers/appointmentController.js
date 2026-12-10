const angular = window.angular;

angular.module("medibookAdmin").controller(
  "AppointmentController",
  [
    "$scope",
    "$location",
    "ApiService",
    "admin",

    function ($scope, $location, ApiService, admin) {

      $scope.admin = admin;
      $scope.appointments = [];

      $scope.search = "";
      $scope.statusFilter = "";

      $scope.loading = false;
      $scope.cancelling = false;
      $scope.error = "";
      $scope.success = "";

      // Appointment statistics
      $scope.stats = {
        total: 0,
        confirmed: 0,
        cancelled: 0,
        completed: 0
      };

      // Calculate statistics
      function calculateStats() {

        $scope.stats.total =
          $scope.appointments.length;

        $scope.stats.confirmed =
          $scope.appointments.filter(function (appointment) {
            return appointment.status === "Confirmed";
          }).length;

        $scope.stats.cancelled =
          $scope.appointments.filter(function (appointment) {
            return appointment.status === "Cancelled";
          }).length;

        $scope.stats.completed =
          $scope.appointments.filter(function (appointment) {
            return appointment.status === "Completed";
          }).length;
      }

      // Handle API errors
      function handleError(error, message) {

        if (error.status === 401 || error.status === 403) {
          $scope.logout();
          return;
        }

        $scope.error = error.data?.message || message;
      }

      // Fetch all appointments
      $scope.loadAppointments = function () {

        $scope.loading = true;
        $scope.error = "";

        return ApiService.get("/appointments")

          .then(function (response) {

            $scope.appointments = response.data;

            calculateStats();
          })

          .catch(function (error) {

            handleError(
              error,
              "Failed to load appointments."
            );
          })

          .finally(function () {
            $scope.loading = false;
          });
      };

      // Search and filter appointments
      $scope.filterAppointments = function (appointment) {

        const search = $scope.search.toLowerCase().trim();

        const searchableText = [
          appointment.patientName,
          appointment.email,
          appointment.phone,
          appointment.doctorId?.name,
          appointment.doctorId?.specialty,
          appointment.date,
          appointment.time
        ].join(" ").toLowerCase();

        const matchesSearch =
          searchableText.includes(search);

        const matchesStatus =
          !$scope.statusFilter ||
          appointment.status === $scope.statusFilter;

        return matchesSearch && matchesStatus;
      };

      // Cancel appointment
      $scope.cancelAppointment = function (appointment) {

        if ($scope.cancelling) return;

        if (appointment.status !== "Confirmed") return;

        const confirmed = window.confirm(
          "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        $scope.cancelling = true;
        $scope.error = "";
        $scope.success = "";

        ApiService.patch(
          "/appointments/" + appointment._id + "/cancel",
          {}
        )

          .then(function (response) {

            $scope.success = response.data.message;

            return $scope.loadAppointments();
          })

          .catch(function (error) {

            handleError(
              error,
              "Failed to cancel appointment."
            );
          })

          .finally(function () {
            $scope.cancelling = false;
          });
      };

      // Admin logout
      $scope.logout = function () {

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminUser");

        $location.path("/login").replace();
      };

      // Load appointments when page opens
      $scope.loadAppointments();
    }
  ]
);