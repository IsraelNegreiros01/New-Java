package com.example.SIST25.locadora.repository;

import com.example.SIST25.locadora.model.Locacao;
import com.example.SIST25.locadora.model.StatusLocacao;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LocacaoRepository extends JpaRepository<Locacao, Long> {
    List<Locacao> findByStatus(StatusLocacao status);
}
