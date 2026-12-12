package com.example.demo.config;

import com.example.demo.model.Atividade;
import com.example.demo.model.Usuario;
import com.example.demo.repository.AtividadeRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(UsuarioRepository usuarioRepo, AtividadeRepository atividadeRepo) {
        return args -> {
            if (usuarioRepo.count() == 0) {
                usuarioRepo.save(new Usuario("Yuri Aluno", "aluno@ufpa.br", "123456"));
            }

            if (atividadeRepo.count() == 0) {
                atividadeRepo.saveAll(List.of(
                    new Atividade("Fundamentos de Engenharia de Software", "Ciclo de vida, processos e modelos de desenvolvimento.", "Nível 1", 1),
                    new Atividade("Metodologias Ágeis e Scrum", "Papéis, eventos, artefatos e sprints no Scrum.", "Nível 2", 2),
                    new Atividade("Engenharia de Requisitos", "Requisitos funcionais, não funcionais e casos de uso.", "Nível 3", 3)
                ));
            }
        };
    }
}
