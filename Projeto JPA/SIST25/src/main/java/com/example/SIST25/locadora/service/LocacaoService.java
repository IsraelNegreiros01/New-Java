package com.example.SIST25.locadora.service;

import com.example.SIST25.locadora.dto.NovaLocacaoRequest;
import com.example.SIST25.locadora.model.*;
import com.example.SIST25.locadora.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class LocacaoService {

    private final LocacaoRepository locacaoRepository;
    private final ClienteRepository clienteRepository;
    private final VeiculoRepository veiculoRepository;

    public LocacaoService(LocacaoRepository locacaoRepository,
                          ClienteRepository clienteRepository,
                          VeiculoRepository veiculoRepository) {
        this.locacaoRepository = locacaoRepository;
        this.clienteRepository = clienteRepository;
        this.veiculoRepository = veiculoRepository;
    }

    @Transactional
    public Locacao abrirLocacao(NovaLocacaoRequest req) {
        Cliente cliente = clienteRepository.findById(req.getClienteId())
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado."));
        Veiculo veiculo = veiculoRepository.findById(req.getVeiculoId())
                .orElseThrow(() -> new IllegalArgumentException("Veículo não encontrado."));

        if (veiculo.getStatus() != StatusVeiculo.DISPONIVEL) {
            throw new IllegalStateException("Veículo indisponível para locação (status atual: " + veiculo.getStatus() + ").");
        }
        if (req.getDataPrevistaDevolucao().isBefore(req.getDataRetirada())) {
            throw new IllegalArgumentException("A data prevista de devolução não pode ser anterior à retirada.");
        }

        long dias = Math.max(1, ChronoUnit.DAYS.between(req.getDataRetirada(), req.getDataPrevistaDevolucao()));
        BigDecimal valorPrevisto = veiculo.getValorDiaria().multiply(BigDecimal.valueOf(dias));

        veiculo.setStatus(StatusVeiculo.ALUGADO);
        veiculoRepository.save(veiculo);

        Locacao locacao = new Locacao();
        locacao.setCliente(cliente);
        locacao.setVeiculo(veiculo);
        locacao.setDataRetirada(req.getDataRetirada());
        locacao.setDataPrevistaDevolucao(req.getDataPrevistaDevolucao());
        locacao.setValorPrevisto(valorPrevisto);
        locacao.setStatus(StatusLocacao.EM_ANDAMENTO);

        return locacaoRepository.save(locacao);
    }

    @Transactional
    public Locacao registrarDevolucao(Long locacaoId, LocalDate dataDevolucaoReal) {
        Locacao locacao = locacaoRepository.findById(locacaoId)
                .orElseThrow(() -> new IllegalArgumentException("Locação não encontrada."));

        if (locacao.getStatus() == StatusLocacao.ENCERRADA) {
            throw new IllegalStateException("Esta locação já foi encerrada.");
        }

        LocalDate dataFinal = (dataDevolucaoReal != null) ? dataDevolucaoReal : LocalDate.now();
        if (dataFinal.isBefore(locacao.getDataRetirada())) {
            throw new IllegalArgumentException("A data de devolução não pode ser anterior à retirada.");
        }

        BigDecimal diaria = locacao.getVeiculo().getValorDiaria();
        long diasReais = Math.max(1, ChronoUnit.DAYS.between(locacao.getDataRetirada(), dataFinal));
        BigDecimal valorTotal = diaria.multiply(BigDecimal.valueOf(diasReais));

        // Multa de 20% por dia de atraso além da data prevista
        long diasAtraso = ChronoUnit.DAYS.between(locacao.getDataPrevistaDevolucao(), dataFinal);
        if (diasAtraso > 0) {
            BigDecimal multa = diaria.multiply(BigDecimal.valueOf(diasAtraso))
                    .multiply(new BigDecimal("0.20"))
                    .setScale(2, RoundingMode.HALF_UP);
            valorTotal = valorTotal.add(multa);
        }

        locacao.setDataDevolucaoReal(dataFinal);
        locacao.setValorFinal(valorTotal);
        locacao.setStatus(StatusLocacao.ENCERRADA);

        Veiculo veiculo = locacao.getVeiculo();
        veiculo.setStatus(StatusVeiculo.DISPONIVEL);
        veiculoRepository.save(veiculo);

        return locacaoRepository.save(locacao);
    }

    public List<Locacao> listarTodas() {
        return locacaoRepository.findAll();
    }

    public List<Locacao> relatorioPorStatus(StatusLocacao status) {
        return locacaoRepository.findByStatus(status);
    }
}
