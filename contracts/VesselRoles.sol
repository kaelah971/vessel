// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

interface IVesselOwner {
    function owner() external view returns (address);
}

/// @title VesselRoles
/// @notice Adds the one role the Vessel does not store: a finance seat that can
///         authorise payday for a workspace. The Vessel owner sets it; the
///         Vessel contract still enforces the payday cap and the agent still
///         broadcasts the payment.
contract VesselRoles {
    error NotVesselOwner();
    error ZeroAddress();

    mapping(address => address) public financeOf;

    event FinanceSet(address indexed vessel, address indexed finance, address indexed by);

    function setFinance(address vessel, address finance) external {
        if (vessel == address(0) || finance == address(0)) revert ZeroAddress();
        if (IVesselOwner(vessel).owner() != msg.sender) revert NotVesselOwner();
        financeOf[vessel] = finance;
        emit FinanceSet(vessel, finance, msg.sender);
    }
}
