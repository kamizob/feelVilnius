package org.example.feelvln.auth.api.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SignUpRequest(
        @NotBlank(message = "Sis laukas yra privalomas")
        @Email(message = "Neteisingas el. pasto formatas")
        String email,

        @NotBlank(message = "Sis laukas yra privalomas")
        @Size(min = 8, max = 64, message = "Netinkamas slaptazodis")
        @Pattern(regexp = "^(?=.*[a-z])(?=.*\\d)(?=.*[^A-Za-z0-9])\\S+$", message = "Netinkamas slaptazodis")
        String password,

        @NotBlank(message = "Sis laukas yra privalomas")
        String confirmPassword,

        @NotBlank(message = "Sis laukas yra privalomas")
        @Size(max = 100, message = "Netinkama vardo reiksme")
        String firstName,

        @NotBlank(message = "Sis laukas yra privalomas")
        @Size(max = 100, message = "Netinkama pavardes reiksme")
        String lastName
) {
}
