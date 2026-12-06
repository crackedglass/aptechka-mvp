package ru.aptechka.backend.stock;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.web.bind.annotation.RestController;

import ru.aptechka.backend.account.CurrentUser;
import ru.aptechka.backend.api.StockApi;
import ru.aptechka.backend.stock.StockService.ScanResult;
import ru.aptechka.backend.stock.StockService.StockValues;
import ru.aptechka.backend.stock.StockService.StockView;

@RestController
public class StockController implements StockApi {

	private final StockService stock;

	public StockController(StockService stock) {
		this.stock = stock;
	}

	public record StockRequest(
			@NotBlank @Size(max = 100) String name,
			@NotBlank @Size(max = 50) String strength,
			@NotBlank @Size(max = 30) String form,
			@NotBlank @Size(max = 20) String unit,
			@NotNull @DecimalMin("0") @DecimalMax("100000") BigDecimal qty,
			@Min(1) @Max(1000) Integer packSize,
			LocalDate expiry,
			@Size(max = 200) String gtin) {

		StockValues values() {
			return new StockValues(new MedIdentity(name, strength, form, unit), qty, packSize, expiry, gtin);
		}

	}

	public record ScanRequest(@NotBlank @Size(max = 300) String code) {
	}

	@Override
	public List<StockView> listStock(UUID patientId, CurrentUser me) {
		return stock.list(patientId, me.id());
	}

	@Override
	public StockView addStockItem(UUID patientId, StockRequest r, CurrentUser me) {
		return stock.add(patientId, me.id(), r.values());
	}

	@Override
	public StockView updateStockItem(UUID patientId, UUID itemId, StockRequest r, CurrentUser me) {
		return stock.update(patientId, me.id(), itemId, r.values());
	}

	@Override
	public void deleteStockItem(UUID patientId, UUID itemId, CurrentUser me) {
		stock.delete(patientId, me.id(), itemId);
	}

	// Barcode or DataMatrix from the camera → what the package is and what is already known about it.
	@Override
	public ScanResult scanStockCode(UUID patientId, ScanRequest r, CurrentUser me) {
		return stock.scan(patientId, me.id(), r.code());
	}

}
