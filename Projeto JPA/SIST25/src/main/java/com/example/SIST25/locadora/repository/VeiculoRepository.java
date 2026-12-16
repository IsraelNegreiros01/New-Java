package com.example.SIST25.locadora.repository;

import com.example.SIST25.locadora.model.StatusVeiculo;
import com.example.SIST25.locadora.model.Veiculo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VeiculoRepository extends JpaRepository<Veiculo, Long> {
    List<Veiculo> findByStatus(StatusVeiculo status);
}
