package com.example.SIST25.locadora.config;

import com.example.SIST25.locadora.model.*;
import com.example.SIST25.locadora.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;

@Configuration
public class CargaInicialConfig {

    @Bean
    CommandLineRunner seedData(ClienteRepository clienteRepo, VeiculoRepository veiculoRepo) {
        return args -> {
            if (clienteRepo.count() == 0) {
                Cliente c = new Cliente();
                c.setNome("Mariana Costa");
                c.setCpf("123.456.789-00");
                c.setCnh("04589123456");
                c.setTelefone("(31) 99888-7766");
                clienteRepo.save(c);
            }
            if (veiculoRepo.count() == 0) {
                Veiculo v1 = new Veiculo();
                v1.setPlaca("ABC-1D23");
                v1.setMarca("Fiat");
                v1.setModelo("Argo Drive 1.3");
                v1.setAno(2024);
                v1.setValorDiaria(new BigDecimal("140.00"));
                v1.setStatus(StatusVeiculo.DISPONIVEL);
                veiculoRepo.save(v1);

                Veiculo v2 = new Veiculo();
                v2.setPlaca("XYZ-9K88");
                v2.setMarca("Jeep");
                v2.setModelo("Compass Longitude");
                v2.setAno(2025);
                v2.setValorDiaria(new BigDecimal("290.00"));
                v2.setStatus(StatusVeiculo.DISPONIVEL);
                veiculoRepo.save(v2);
            }
        };
    }
}
