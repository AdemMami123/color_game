package com.auth.service;

import com.auth.entity.CellColor;
import com.auth.entity.User;
import com.auth.repository.CellColorRepository;
import com.auth.repository.UserRepository;
import com.auth.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final CellColorRepository cellColorRepository;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, CellColorRepository cellColorRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.cellColorRepository = cellColorRepository;
    }

    public Map<String, Object> register(String email, String password) throws Exception {
        // Check if user already exists
        if (userRepository.findByEmail(email).isPresent()) {
            throw new Exception("Email already registered");
        }

        // Create new user
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        User savedUser = userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("id", savedUser.getId());
        response.put("email", savedUser.getEmail());
        response.put("message", "User registered successfully");
        return response;
    }

    public Map<String, Object> login(String email, String password) throws Exception {
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            throw new Exception("Invalid email or password");
        }

        User user = userOpt.get();

        // Verify password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new Exception("Invalid email or password");
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(email);

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("email", user.getEmail());
        response.put("id", user.getId());
        return response;
    }

    public void saveCellColor(Long userId, Integer row, Integer col, String color) throws Exception {
        System.out.println("saveCellColor service called - userId: " + userId + ", row: " + row + ", col: " + col + ", color: " + color);
        var user = userRepository.findById(userId).orElseThrow(() -> new Exception("User not found"));
        var existing = cellColorRepository.findByUserIdAndRowIndexAndColIndex(userId, row, col);
        if (existing.isPresent()) {
            var cc = existing.get();
            cc.setColor(color);
            cellColorRepository.save(cc);
            System.out.println("Updated existing cell color");
        } else {
            var cc = new CellColor();
            cc.setUser(user);
            cc.setRowIndex(row);
            cc.setColIndex(col);
            cc.setColor(color);
            cellColorRepository.save(cc);
            System.out.println("Created new cell color");
        }
    }

    public List<CellColor> getCellColors(Long userId) {
        System.out.println("getCellColors service called for userId: " + userId);
        List<CellColor> colors = cellColorRepository.findByUserId(userId);
        System.out.println("Found " + colors.size() + " colors for user");
        return colors;
    }

}
